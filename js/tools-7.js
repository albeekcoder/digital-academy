/* الأدوات 20-24 — البصمات، UUID، كيانات HTML، نص الملء */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var h = C.h, field = C.field, area = C.area, input = C.input, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText, esc = C.esc;
  var T = C.T;

  T["hash-generator"] = function (root) {
    var src = area("", "نص لحساب البصمة…", 6);
    var algo = h("select", { class: "inp" },
      h("option", { value: "SHA-256" }, "SHA-256"),
      h("option", { value: "SHA-1" }, "SHA-1"),
      h("option", { value: "SHA-512" }, "SHA-512"));
    var st = status(), outBox = out("");
    var timer = null;
    function run() {
      if (!(global.crypto && global.crypto.subtle)) {
        return say(st, false, "Web Crypto غير متاح في هذا المتصفح أو خارج اتصال آمن");
      }
      var bytes = new TextEncoder().encode(src.value);
      global.crypto.subtle.digest(algo.value, bytes).then(function (buf) {
        var hex = Array.prototype.slice.call(new Uint8Array(buf)).map(function (b) {
          return b.toString(16).padStart(2, "0");
        }).join("");
        outBox.textContent = hex;
        say(st, true, algo.value + " · " + hex.length * 4 + " بت");
      }, function (e) { say(st, false, "تعذّر الحساب: " + e.message); });
    }
    src.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 300); });
    algo.addEventListener("change", run);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النص", src), field("الخوارزمية", algo),
        row(btn("حساب", run, "primary"), btn("نسخ البصمة", function () { copyText(outBox.textContent, st); })), st,
        h("p", { class: "hint", text: "البصمة للتحقق من سلامة البيانات، وليست تشفيرًا ولا يمكن عكسها." })),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "البصمة"), outBox)
    ));
    run();
  };

  T["uuid"] = function (root) {
    var count = h("select", { class: "inp" },
      [1, 5, 10, 25].map(function (n) { return h("option", { value: String(n) }, String(n)); }));
    var st = status(), outBox = out("");
    function gen() {
      var n = parseInt(count.value, 10), list = [];
      for (var i = 0; i < n; i++) {
        if (global.crypto && global.crypto.randomUUID) {
          list.push(global.crypto.randomUUID());
        } else {
          var b = new Uint8Array(16);
          global.crypto.getRandomValues(b);
          b[6] = (b[6] & 15) | 64;
          b[8] = (b[8] & 63) | 128;
          var hx = Array.prototype.slice.call(b).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
          list.push(hx.slice(0, 8) + "-" + hx.slice(8, 12) + "-" + hx.slice(12, 16) + "-" + hx.slice(16, 20) + "-" + hx.slice(20));
        }
      }
      outBox.textContent = list.join("\n");
      say(st, true, "وُلّد " + n + " معرّفًا داخل المتصفح");
    }
    count.addEventListener("change", gen);
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("العدد", count),
        row(btn("توليد", gen, "primary"), btn("نسخ الكل", function () { copyText(outBox.textContent, st); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعرّفات"), outBox)
    ));
    gen();
  };

  T["html-entities"] = function (root) {
    var src = area('<p class="x">نص & رموز < 5 > 2</p>', null, 6);
    var st = status(), outBox = out("");
    function enc() {
      outBox.textContent = esc(src.value);
      say(st, true, "تم التهريب: الرموز تُعرض كنص");
    }
    function dec() {
      var d = document.createElement("textarea");
      d.innerHTML = src.value;
      outBox.textContent = d.value;
      say(st, true, "تم فك التهريب");
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("النص", src),
        row(btn("تهريب", enc, "primary"), btn("فك التهريب", dec),
          btn("نسخ الناتج", function () { copyText(outBox.textContent, st); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الناتج"), outBox)
    ));
    enc();
  };

  T["lorem-ipsum"] = function (root) {
    var words = ("الويب صفحة تصميم تجربة مستخدم بيانات واجهة برمجية حالة تحميل خطأ فراغ تخطيط شبكة لون تباين استجابة تخزين محلي مفتاح قيمة مورد مسار طلب نتيجة مراجعة اختبار أمان ثغرة تحقق محتوى عربي درس مهارة تطبيق مثال توضيح ملاحظة نص فقرة جملة كلمة بداية نهاية").split(" ");
    var count = input("40", "", "text");
    var unit = h("select", { class: "inp" },
      h("option", { value: "w" }, "كلمة"), h("option", { value: "s" }, "جملة"), h("option", { value: "p" }, "فقرة"));
    var st = status(), outBox = out("");
    function word() { return words[Math.floor(Math.random() * words.length)]; }
    function sentence() {
      var n = 6 + Math.floor(Math.random() * 8), arr = [];
      for (var i = 0; i < n; i++) arr.push(word());
      return arr.join(" ") + ".";
    }
    function run() {
      var n = parseInt(count.value, 10);
      if (!isFinite(n) || n < 1) return say(st, false, "أدخل عددًا صحيحًا أكبر من صفر");
      n = Math.min(n, unit.value === "w" ? 800 : unit.value === "s" ? 40 : 12);
      var text, a = [], i;
      if (unit.value === "w") {
        for (i = 0; i < n; i++) a.push(word());
        text = a.join(" ") + ".";
      } else if (unit.value === "s") {
        for (i = 0; i < n; i++) a.push(sentence());
        text = a.join(" ");
      } else {
        for (i = 0; i < n; i++) {
          var para = [], cnt = 3 + Math.floor(Math.random() * 3);
          for (var j = 0; j < cnt; j++) para.push(sentence());
          a.push(para.join(" "));
        }
        text = a.join("\n\n");
      }
      outBox.textContent = text;
      say(st, true, "نص ملء للتصميم فقط — هذا ليس محتوى تعليميًا");
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("العدد", count), field("الوحدة", unit),
        row(btn("توليد", run, "primary"), btn("نسخ", function () { copyText(outBox.textContent, st); })), st,
        h("p", { class: "hint", text: "نص الملء للتصميم فقط. دروس الأكاديمية كلها مكتوبة بمحتوى أصلي." })),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الناتج"), outBox)
    ));
    run();
  };
})(window);
