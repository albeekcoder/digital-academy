/* ==========================================================================
   الأكاديمية الرقمية — الأدوات 1-5
   ملاعب HTML وCSS وJS، منسق JSON، مختبر التعابير النمطية.
   ========================================================================== */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) { if (global.console) console.error("tools-1.js يحتاج tools.js قبله"); return; }
  var h = C.h, field = C.field, area = C.area, input = C.input, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText, frame = C.frame;
  var T = C.T;

  /* HTML playground */
  T["html-playground"] = function (root) {
    var sample = [
      '<section class="card">',
      '  <h2>مرحبًا بك</h2>',
      '  <p>عدّل هذا الكود ثم اضغط تشغيل.</p>',
      '  <ul><li>عنصر أول</li><li>عنصر ثانٍ</li></ul>',
      '</section>'
    ].join("\n");
    var style = "body{font-family:system-ui,sans-serif;background:#0b1020;color:#e8eefc;padding:18px}" +
      ".card{background:#131b33;border:1px solid #24304f;border-radius:14px;padding:16px}" +
      "h2{margin:0 0 8px;font-size:20px}ul{padding-inline-start:20px}li{margin:4px 0}";
    var code = area(sample, null, 10), st = status();
    var preview = frame("", "preview", "allow-scripts allow-modals");
    function run() {
      var doc = '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>' +
        style + "</style></head><body>" + code.value + "</body></html>";
      preview.setAttribute("srcdoc", doc);
      say(st, true, "تم التحديث · حجم الكود " + code.value.length + " حرفًا");
    }
    var t = null;
    code.addEventListener("input", function () { clearTimeout(t); t = setTimeout(run, 500); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" },
        field("كود HTML", code),
        row(btn("تشغيل", run, "primary"), btn("نسخ", function () { copyText(code.value, st); }), btn("مسح", function () { code.value = ""; run(); })),
        st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "النتيجة الحية"), preview)
    ));
    run();
  };

  /* CSS playground */
  T["css-playground"] = function (root) {
    var sample = "body{font-family:system-ui,sans-serif;background:#0b1020;color:#e8eefc;padding:16px}\n" +
      ".card{\n  background:linear-gradient(135deg,#16224a,#0d1430);\n  border:1px solid #2b3a63;\n" +
      "  border-radius:16px;\n  padding:20px;\n  box-shadow:0 12px 30px rgba(0,0,0,.45);\n}\n" +
      ".card h2{margin:0 0 6px;font-size:20px}\n.card p{margin:0;color:#9fb0d0;line-height:1.7}";
    var markup = '<div class="card"><h2>بطاقة قابلة للتنسيق</h2><p>غيّر الأنماط على اليسار وشاهد الأثر هنا فورًا.</p></div>';
    var code = area(sample, null, 12), st = status();
    var preview = frame("", "preview");
    function run() {
      var doc = '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"></head><body>' +
        markup + "<style>" + code.value + "</style></body></html>";
      preview.setAttribute("srcdoc", doc);
      say(st, true, "طُبّقت الأنماط · " + code.value.split("\n").length + " سطرًا");
    }
    var t = null;
    code.addEventListener("input", function () { clearTimeout(t); t = setTimeout(run, 500); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("قواعد CSS", code),
        row(btn("تشغيل", run, "primary"), btn("نسخ", function () { copyText(code.value, st); }), btn("مسح", function () { code.value = ""; run(); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعاينة"), preview)
    ));
    run();
  };

  /* JS playground */
  T["js-playground"] = function (root) {
    var sample = "const nums = [3, 7, 12, 5];\nconst total = nums.reduce((a, b) => a + b, 0);\n" +
      "console.log('المجموع', total);\nconsole.log('المتوسط', (total / nums.length).toFixed(2));\n" +
      "console.table(nums.map((n, i) => ({ index: i, value: n })));";
    var code = area(sample, null, 12), st = status();
    var outBox = out("اضغط تشغيل لتنفيذ الكود، وستظهر المخرجات هنا.");
    var frameEl = h("iframe", { class: "hidden", sandbox: "allow-scripts", srcdoc: "" });
    function onMsg(ev) {
      if (!ev.data || ev.data.channel !== "da-js") return;
      outBox.textContent = ev.data.lines.join("\n") || "(لا مخرجات)";
      say(st, ev.data.lines.join("\n").indexOf("خطأ:") !== 0, "انتهى التنفيذ");
    }
    window.addEventListener("message", onMsg);
    function run() {
      say(st, true, "جارٍ التنفيذ…");
      var safe = code.value.replace(/<\/script/gi, "<\\/script");
      var harness = '<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>body{margin:0;font:13px ui-monospace,monospace}</style></head><body><script>' +
        "var __lines=[];function __post(){parent.postMessage({channel:'da-js',lines:__lines},'*');}" +
        "function __fmt(v){try{return typeof v==='string'?v:JSON.stringify(v);}catch(e){return String(v);}}" +
        "['log','info','warn','error'].forEach(function(k){console[k]=function(){__lines.push([].slice.call(arguments).map(__fmt).join(' '));__post();};});" +
        "window.addEventListener('error',function(e){__lines.push('خطأ: '+e.message);__post();});" +
        "try{" + safe + "}catch(err){__lines.push('خطأ: '+err.message);}" +
        "setTimeout(__post,50);" +
        "<\/script></body></html>";
      frameEl.setAttribute("srcdoc", harness);
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("كود JavaScript", code),
        row(btn("تشغيل", run, "primary"), btn("نسخ", function () { copyText(code.value, st); }), btn("مسح المخرجات", function () { outBox.textContent = ""; })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المخرجات"), outBox, frameEl)
    ));
    return function () { window.removeEventListener("message", onMsg); };
  };

  /* JSON formatter */
  T["json-formatter"] = function (root) {
    var src = area('{"name":"الأكاديمية","courses":6,"tags":["ويب","بيانات"],"active":true}', null, 10);
    var spaces = h("select", { class: "inp" },
      h("option", { value: "2" }, "مسافتان"),
      h("option", { value: "4" }, "أربع مسافات"),
      h("option", { value: "0" }, "سطر واحد"));
    var st = status(), outBox = out("");
    function parse() {
      try { return { ok: true, value: JSON.parse(src.value) }; }
      catch (e) { return { ok: false, error: e }; }
    }
    function fail(err) {
      var msg = String(err && err.message ? err.message : err);
      var pos = /position (\d+)/.exec(msg);
      var where = "";
      if (pos) {
        var p = parseInt(pos[1], 10), before = src.value.slice(0, p).split("\n");
        where = " · السطر " + before.length + "، العمود " + (before[before.length - 1].length + 1);
      }
      say(st, false, "JSON غير صالح: " + msg + where);
      outBox.textContent = "";
    }
    function fmt() {
      var r = parse();
      if (!r.ok) return fail(r.error);
      var n = parseInt(spaces.value, 10);
      outBox.textContent = n === 0 ? JSON.stringify(r.value) : JSON.stringify(r.value, null, n);
      say(st, true, "JSON صالح · نوع الجذر: " + (Array.isArray(r.value) ? "مصفوفة" : typeof r.value));
    }
    function minify() {
      var r = parse();
      if (!r.ok) return fail(r.error);
      outBox.textContent = JSON.stringify(r.value);
      say(st, true, "تم التصغير");
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("نص JSON", src),
        row(field("التنسيق", spaces), btn("تنسيق", fmt, "primary"), btn("تصغير", minify), btn("نسخ الناتج", function () { copyText(outBox.textContent, st); })),
        st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الناتج"), outBox)
    ));
    fmt();
  };

  /* Regex tester */
  T["regex-tester"] = function (root) {
    var pat = input("(\\p{L}+)", "النمط، مثال: \\d+", "text");
    var flags = input("gu", "الأعلام: g i m u s y", "text");
    var text = area("اكتب هنا نصًا للتجربة: الأكاديمية الرقمية 2026", null, 8);
    var st = status(), outBox = out("");
    function run() {
      outBox.textContent = "";
      var re;
      try { re = new RegExp(pat.value, flags.value.replace(/[^gimsuyd]/g, "")); }
      catch (e) { return say(st, false, "نمط غير صالح: " + e.message); }
      var m, count = 0, lines = [];
      if (flags.value.indexOf("g") === -1) {
        m = re.exec(text.value);
        if (m) {
          lines.push("مطابقة عند " + m.index + ": «" + m[0] + "»");
          if (m.length > 1) lines.push("المجموعات: " + m.slice(1).map(function (g) { return g === undefined ? "—" : g; }).join(" | "));
          count = 1;
        }
      } else {
        var guard = 0;
        while ((m = re.exec(text.value)) !== null && guard++ < 5000) {
          count++;
          lines.push(count + ") عند " + m.index + ": «" + m[0] + "»" + (m.length > 1 ? " · مجموعات: " + m.slice(1).map(function (g) { return g === undefined ? "—" : g; }).join(" | ") : ""));
          if (m[0] === "") re.lastIndex++;
        }
        if (guard >= 5000) lines.push("توقف العرض بعد 5000 مطابقة");
      }
      outBox.textContent = lines.length ? lines.join("\n") : "لا مطابقات.";
      say(st, count > 0, count === 0 ? "لا مطابقات لهذا النمط" : "عدد المطابقات: " + count);
    }
    [pat, flags, text].forEach(function (el) { el.addEventListener("input", run); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" },
        row(field("النمط", pat), field("الأعلام", flags)),
        field("النص", text),
        row(btn("اختبار", run, "primary"), btn("نسخ النمط", function () { copyText("/" + pat.value + "/" + flags.value, st); })),
        st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المطابقات"), outBox)
    ));
    run();
  };
})(window);
