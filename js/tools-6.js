/* الأدوات 16-19 — الوحدات، الأوقات، Base64، ترميز الروابط */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var h = C.h, field = C.field, area = C.area, input = C.input, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText;
  var T = C.T;

  T["unit-converter"] = function (root) {
    var groups = {
      "px وrem": { units: ["px", "rem", "em"], base: 16 },
      "طول": { factor: { mm: 1, cm: 10, m: 1000, km: 1000000, in: 25.4, ft: 304.8, yd: 914.4, mi: 1609344 },
        units: ["mm", "cm", "m", "km", "in", "ft", "yd", "mi"] },
      "بيانات": { factor: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824 }, units: ["B", "KB", "MB", "GB"] },
      "وزن": { factor: { mg: 1, g: 1000, kg: 1000000, lb: 453592.37 }, units: ["mg", "g", "kg", "lb"] }
    };
    var cat = h("select", { class: "inp" }, Object.keys(groups).map(function (k) { return h("option", { value: k }, k); }));
    var val = input("16", "", "text");
    var from = h("select", { class: "inp" }), to = h("select", { class: "inp" });
    var st = status(), outBox = out("");
    function run() {
      var n = parseFloat(String(val.value).replace(",", "."));
      if (!isFinite(n)) return say(st, false, "أدخل رقمًا صالحًا");
      var g = groups[cat.value], result, note;
      if (g.base) {
        var px = from.value === "px" ? n : n * g.base;
        result = from.value === to.value ? n : (to.value === "px" ? px : px / g.base);
        note = "القاعدة: px = rem × حجم خط الجذر (16px افتراضيًا)";
      } else {
        result = (n * g.factor[from.value]) / g.factor[to.value];
        note = "تحويل بمعاملات قياسية بين وحدات " + cat.value;
      }
      outBox.textContent = n + " " + from.value + " = " + (Math.round(result * 1e6) / 1e6) + " " + to.value;
      say(st, true, note);
    }
    function fill() {
      var g = groups[cat.value];
      from.innerHTML = ""; to.innerHTML = "";
      g.units.forEach(function (u) { from.appendChild(h("option", { value: u }, u)); });
      g.units.forEach(function (u) { to.appendChild(h("option", { value: u }, u)); });
      to.selectedIndex = g.units.length > 1 ? 1 : 0;
      run();
    }
    [cat, val, from, to].forEach(function (el) {
      el.addEventListener("input", run);
      el.addEventListener("change", run);
    });
    cat.addEventListener("change", fill);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النوع", cat), field("القيمة", val),
        row(field("من", from), field("إلى", to)),
        row(btn("نسخ النتيجة", function () { copyText(outBox.textContent, st); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "النتيجة"), outBox)
    ));
    fill();
  };

  T["timestamp-converter"] = function (root) {
    var stamp = input(String(Math.floor(Date.now() / 1000)), "طابع زمني بالثواني أو المللي ثانية", "text");
    var st = status(), outBox = out("");
    var dateIn = h("input", { class: "inp", type: "datetime-local" });
    var reverse = out("");
    function fromStamp() {
      var n = parseInt(String(stamp.value).trim(), 10);
      if (!isFinite(n)) return say(st, false, "أدخل رقمًا صالحًا");
      var ms = String(stamp.value).trim().length > 11 ? n : n * 1000;
      var d = new Date(ms);
      if (isNaN(d.getTime())) return say(st, false, "الطابع خارج المدى المسموح");
      outBox.textContent = [
        "محلي: " + d.toLocaleString("ar", { dateStyle: "full", timeStyle: "medium" }),
        "UTC: " + d.toUTCString(),
        "ISO: " + d.toISOString(),
        "ثوانٍ: " + Math.floor(ms / 1000),
        "مللي ثانية: " + ms,
        "اليوم: " + d.toLocaleDateString("ar", { weekday: "long" })
      ].join("\n");
      say(st, true, "حُوّل الطابع الزمني");
    }
    function fromDate() {
      if (!dateIn.value) return;
      var d = new Date(dateIn.value);
      reverse.textContent = "ثوانٍ: " + Math.floor(d.getTime() / 1000) + " · ISO: " + d.toISOString();
      say(st, true, "تم حساب الطابع من التاريخ");
    }
    stamp.addEventListener("input", fromStamp);
    dateIn.addEventListener("input", fromDate);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("طابع زمني (Unix)", stamp),
        row(btn("الآن", function () { stamp.value = String(Math.floor(Date.now() / 1000)); fromStamp(); }),
          btn("نسخ", function () { copyText(outBox.textContent, st); })), st,
        field("تاريخ إلى طابع", dateIn), reverse),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "النتيجة"), outBox)
    ));
    fromStamp();
  };

  T["base64"] = function (root) {
    var src = area("مرحبًا بالأكاديمية الرقمية", null, 8);
    var st = status(), outBox = out("");
    function encode() {
      try {
        var bytes = new TextEncoder().encode(src.value);
        var bin = "";
        bytes.forEach(function (b) { bin += String.fromCharCode(b); });
        outBox.textContent = btoa(bin);
        say(st, true, "تم الترميز UTF-8");
      } catch (e) { say(st, false, "تعذّر الترميز: " + e.message); }
    }
    function decode() {
      try {
        var bin2 = atob(String(src.value).trim());
        var arr = new Uint8Array(bin2.length);
        for (var i = 0; i < bin2.length; i++) arr[i] = bin2.charCodeAt(i);
        outBox.textContent = new TextDecoder().decode(arr);
        say(st, true, "تم فك الترميز");
      } catch (e) { say(st, false, "نص Base64 غير صالح: " + e.message); }
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النص", src),
        row(btn("ترميز", encode, "primary"), btn("فك الترميز", decode),
          btn("نسخ الناتج", function () { copyText(outBox.textContent, st); }),
          btn("مسح", function () { src.value = ""; outBox.textContent = ""; })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الناتج"), outBox)
    ));
    encode();
  };

  T["url-encoder"] = function (root) {
    var src = area("https://example.com/search?q=أكاديمية رقمية&page=2", null, 6);
    var part = h("select", { class: "inp" },
      h("option", { value: "component" }, "مكوّن (encodeURIComponent)"),
      h("option", { value: "uri" }, "رابط كامل (encodeURI)"));
    var st = status(), outBox = out("");
    function encode() {
      outBox.textContent = part.value === "uri" ? encodeURI(src.value) : encodeURIComponent(src.value);
      say(st, true, "تم الترميز");
    }
    function decode() {
      try {
        outBox.textContent = part.value === "uri" ? decodeURI(src.value) : decodeURIComponent(src.value);
        say(st, true, "تم فك الترميز");
      } catch (e) { say(st, false, "نص غير صالح: " + e.message); }
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النص أو الرابط", src), field("النوع", part),
        row(btn("ترميز", encode, "primary"), btn("فك الترميز", decode),
          btn("نسخ الناتج", function () { copyText(outBox.textContent, st); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الناتج"), outBox)
    ));
    encode();
  };
})(window);
