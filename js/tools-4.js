/* الأدوات 7-9 — محلل النص، عدّاد الكلمات، محوّل حالة الأحرف */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var h = C.h, field = C.field, area = C.area, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText;
  var T = C.T;
  var LETTERS = /[\u0600-\u06FF\u0750-\u077FA-Za-z0-9]/g;

  T["text-analyzer"] = function (root) {
    var src = area("", "ألصق نصًا عربيًا أو إنجليزيًا لتحليله…", 12);
    var st = status(), table = h("div", { class: "stats" });
    function stats(t) {
      var words = t.trim() ? t.trim().split(/\s+/) : [];
      var sentences = t.split(/[.!?؟…]+\s*|\n+/).filter(function (s) { return s.trim().length; });
      var paragraphs = t.split(/\n{2,}/).filter(function (s) { return s.trim().length; });
      var letters = (t.match(LETTERS) || []).length;
      var seen = {}, unique = 0;
      words.forEach(function (w) {
        var k = w.replace(/[^\u0600-\u06FFA-Za-z0-9]/g, "").toLowerCase();
        if (k && !seen[k]) { seen[k] = 1; unique++; }
      });
      var longWords = words.filter(function (w) { return w.replace(/[^\u0600-\u06FFA-Za-z]/g, "").length > 7; }).length;
      var avg = words.length ? Math.round((letters / words.length) * 10) / 10 : 0;
      return [
        ["الكلمات", words.length], ["الحروف (بلا مسافات)", t.replace(/\s/g, "").length],
        ["الحروف والأرقام", letters], ["الجمل", sentences.length], ["الفقرات", paragraphs.length],
        ["كلمات فريدة", unique], ["كلمات طويلة (+7)", longWords],
        ["متوسط طول الكلمة", avg], ["أسطر", t.split("\n").length],
        ["زمن القراءة (تقديري)", Math.max(1, Math.round(words.length / 180)) + " دقيقة"]
      ];
    }
    function run() {
      var data = stats(src.value);
      table.innerHTML = "";
      data.forEach(function (pair) {
        table.appendChild(h("div", { class: "stat" },
          h("span", { class: "stat-k", text: pair[0] }),
          h("strong", { class: "stat-v", text: String(pair[1]) })));
      });
      say(st, true, "حُدِّث التحليل محليًا داخل المتصفح");
    }
    src.addEventListener("input", run);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النص", src),
        row(btn("تحليل", run, "primary"), btn("مسح", function () { src.value = ""; run(); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الأرقام"), table)
    ));
    run();
  };

  T["word-counter"] = function (root) {
    var src = area("", "اكتب أو ألصق…", 10);
    var st = status(), outBox = out("");
    function run() {
      var t = src.value;
      var words = t.trim() ? t.trim().split(/\s+/).length : 0;
      outBox.textContent = "كلمات: " + words + "\nحروف: " + t.length +
        "\nحروف بلا مسافات: " + t.replace(/\s/g, "").length +
        "\nأسطر: " + (t ? t.split("\n").length : 0);
      say(st, true, "العدّ يتحدث أثناء الكتابة");
    }
    src.addEventListener("input", run);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النص", src),
        row(btn("نسخ الأرقام", function () { copyText(outBox.textContent, st); }),
          btn("مسح", function () { src.value = ""; run(); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "العدّ"), outBox)
    ));
    run();
  };

  T["case-converter"] = function (root) {
    var src = area("أكاديمية رقمية عربية", null, 4);
    var st = status(), outBox = out("");
    var ops = [
      ["كبير", function (s) { return s.toUpperCase(); }],
      ["صغير", function (s) { return s.toLowerCase(); }],
      ["عنوان", function (s) {
        return s.replace(/\S+/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); });
      }],
      ["snake_case", function (s) { return s.trim().replace(/\s+/g, "_").toLowerCase(); }],
      ["kebab-case", function (s) { return s.trim().replace(/\s+/g, "-").toLowerCase(); }],
      ["camelCase", function (s) {
        return s.trim().split(/\s+/).map(function (w, i) {
          return i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        }).join("");
      }]
    ];
    function apply(fn) {
      outBox.textContent = fn(src.value);
      say(st, true, "طُبّلت الحالة، ويمكنك نسخ الناتج");
    }
    root.appendChild(h("div", { class: "tool-col" },
      field("النص", src),
      h("div", { class: "row wrap" }, ops.map(function (op) {
        return btn(op[0], function () { apply(op[1]); }, "ghost");
      })),
      row(btn("نسخ الناتج", function () { copyText(outBox.textContent, st); })), st,
      h("div", { class: "tool-head" }, "الناتج"), outBox
    ));
    apply(ops[2][1]);
  };
})(window);
