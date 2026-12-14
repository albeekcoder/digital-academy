/* ==========================================================================
   الأكاديمية الرقمية — الأدوات 10-12
   مولّد كلمة المرور، مولّد QR، منتقي الألوان.
   ========================================================================== */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) { if (global.console) console.error("tools-3.js يحتاج tools.js قبله"); return; }
  var h = C.h, field = C.field, input = C.input, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText;
  var T = C.T;

  T["password-generator"] = function (root) {
    var len = h("input", { class: "inp", type: "range", min: "8", max: "64", value: "20" });
    var lenOut = h("strong", { class: "stat-v", text: "20" });
    var useUpper = h("input", { type: "checkbox", checked: true });
    var useLower = h("input", { type: "checkbox", checked: true });
    var useNum = h("input", { type: "checkbox", checked: true });
    var useSym = h("input", { type: "checkbox", checked: true });
    var st = status(), outBox = out("");
    function pick(len2) {
      var upper = "ABCDEFGHJKLMNPQRSTUVWXYZ", lower = "abcdefghijkmnopqrstuvwxyz",
        num = "23456789", sym = "!@#$%^&*()-_=+[]{};:,.?";
      var pool = "";
      if (useUpper.checked) pool += upper;
      if (useLower.checked) pool += lower;
      if (useNum.checked) pool += num;
      if (useSym.checked) pool += sym;
      if (!pool) return { error: "اختر مجموعة أحرف واحدة على الأقل" };
      var arr = new Uint32Array(len2), res = "";
      crypto.getRandomValues(arr);
      for (var i = 0; i < len2; i++) res += pool.charAt(arr[i] % pool.length);
      return { value: res, pool: pool.length };
    }
    function run() {
      var n = parseInt(len.value, 10);
      lenOut.textContent = String(n);
      var r = pick(n);
      if (r.error) { outBox.textContent = ""; return say(st, false, r.error); }
      outBox.textContent = r.value;
      var bits = Math.round(n * Math.log2(r.pool));
      say(st, true, "وُلّدت محليًا · إنتروبيا تقديرية " + bits + " بت");
    }
    len.addEventListener("input", run);
    root.appendChild(h("div", { class: "tool-col" },
      field("الطول", h("div", { class: "row" }, len, lenOut)),
      h("div", { class: "row wrap" },
        h("label", { class: "chk" }, useUpper, " أحرف كبيرة"),
        h("label", { class: "chk" }, useLower, " أحرف صغيرة"),
        h("label", { class: "chk" }, useNum, " أرقام"),
        h("label", { class: "chk" }, useSym, " رموز")),
      row(btn("توليد", run, "primary"), btn("نسخ", function () { copyText(outBox.textContent, st); })),
      st, h("div", { class: "tool-head" }, "كلمة المرور"), outBox
    ));
    [useUpper, useLower, useNum, useSym].forEach(function (c) { c.addEventListener("change", run); });
    run();
  };

  T["qr-generator"] = function (root) {
    var text = input("https://albeekcoder.github.io/digital-academy/", "نص أو رابط", "text");
    var level = h("select", { class: "inp" },
      h("option", { value: "M" }, "تصحيح متوسط (M)"),
      h("option", { value: "L" }, "تصحيح منخفض (L) — سعة أكبر"));
    var st = status();
    var canvas = h("canvas", { width: 320, height: 320, class: "qr-canvas" });
    var ctx = canvas.getContext("2d");
    var last = null;
    function run() {
      var r = C.qrBuild(text.value, level.value);
      if (!r) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        last = null;
        return say(st, false, "النص أطول من سعة الإصدارات المدعومة (10) عند هذا المستوى. اختصر النص أو اختر تصحيحًا منخفضًا.");
      }
      last = r;
      var quiet = 4, total = r.size + quiet * 2;
      var scale = Math.max(1, Math.floor(canvas.width / total));
      var px = scale * total;
      canvas.width = canvas.height = px;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, px, px);
      ctx.fillStyle = "#0b1020";
      for (var y = 0; y < r.size; y++)
        for (var x = 0; x < r.size; x++)
          if (r.grid[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
      say(st, true, "الإصدار " + r.version + " · مستوى " + r.level + " · " + r.size + "×" + r.size + " وحدة");
    }
    text.addEventListener("input", run);
    level.addEventListener("change", run);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("المحتوى", text), field("مستوى التصحيح", level),
        row(btn("توليد", run, "primary"), btn("تحميل PNG", function () {
          if (!last) return say(st, false, "لا يوجد رمز بعد");
          canvas.toBlob(function (blob) {
            var a = h("a", { href: URL.createObjectURL(blob), download: "qr.png" });
            document.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
          });
        })), st,
        h("p", { class: "hint", text: "الرموز تُرسم داخل متصفحك بمُرمِّز مكتوب في هذه الصفحة، بلا مكتبة خارجية." })),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الرمز"), canvas)
    ));
    run();
  };

  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return null;
    var v = m[1];
    if (v.length === 3) v = v.replace(/(.)/g, "$1$1");
    return { r: parseInt(v.slice(0, 2), 16), g: parseInt(v.slice(2, 4), 16), b: parseInt(v.slice(4, 6), 16) };
  }
  function luminance(c) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function rgbToHsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var hh = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) hh = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) hh = (b - r) / d + 2;
      else hh = (r - g) / d + 4;
      hh *= 60;
    }
    return { h: Math.round(hh), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  T["color-picker"] = function (root) {
    var picker = h("input", { type: "color", value: "#2e7bff", class: "color-input" });
    var hexIn = input("#2e7bff", "#2e7bff", "text");
    var st = status(), swatch = h("div", { class: "swatch" }), info = out("");
    function run(hex) {
      var c = hexToRgb(hex);
      if (!c) return say(st, false, "قيمة HEX غير صالحة. استخدم شكل #2e7bff أو #28f");
      var norm = "#" + [c.r, c.g, c.b].map(function (n) { return n.toString(16).padStart(2, "0"); }).join("");
      picker.value = norm;
      hexIn.value = norm;
      swatch.style.background = norm;
      var hsl = rgbToHsl(c);
      var white = contrast(c, { r: 255, g: 255, b: 255 });
      var black = contrast(c, { r: 0, g: 0, b: 0 });
      info.textContent = "HEX " + norm + "\nRGB rgb(" + c.r + ", " + c.g + ", " + c.b + ")\nHSL hsl(" +
        hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)\nتباين مع الأبيض: " + white.toFixed(2) + ":1" +
        "\nتباين مع الأسود: " + black.toFixed(2) + ":1" +
        "\nأفضل تباين للنص: " + (white > black ? "أبيض" : "أسود") +
        " (AA يحتاج 4.5:1 للنص العادي)";
      say(st, true, "حُسبت القيم والتباين");
    }
    picker.addEventListener("input", function () { run(picker.value); });
    hexIn.addEventListener("input", function () { run(hexIn.value); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("اختيار اللون", picker), field("قيمة HEX", hexIn),
        row(btn("نسخ HEX", function () { copyText(picker.value, st); }), btn("نسخ RGB", function () {
          var c = hexToRgb(picker.value); copyText("rgb(" + c.r + ", " + c.g + ", " + c.b + ")", st);
        })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعاينة"), swatch, info)
    ));
    run("#2e7bff");
  };

  C.hexToRgb = hexToRgb;
})(window);
