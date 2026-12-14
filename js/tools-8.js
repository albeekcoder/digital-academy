/* الأدوات 22، 25، 26 — CSV/JSON، معاينة التجاوب، مكتبة المقاطع */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var h = C.h, field = C.field, area = C.area, input = C.input, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText;
  var T = C.T;

  function parseCsv(text, delim) {
    var rows = [], row = [], cur = "", q = false, i, ch;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      if (q) {
        if (ch === '"' && text.charAt(i + 1) === '"') { cur += '"'; i++; }
        else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cur); cur = ""; }
      else if (ch === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
      else if (ch !== "\r") cur += ch;
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c.length; }); });
  }

  T["csv-json"] = function (root) {
    var src = area("name,level,lessons\nHTML,مبتدئ,6\nجافاسكربت,متوسط,6", null, 10);
    var delim = h("select", { class: "inp" },
      h("option", { value: "," }, "فاصلة ,"),
      h("option", { value: ";" }, "فاصلة منقوطة ;"),
      h("option", { value: "\t" }, "Tab"));
    var st = status(), outBox = out("");
    function toJson() {
      var rows = parseCsv(src.value, delim.value);
      if (rows.length < 2) return say(st, false, "الجدول يحتاج صف رؤوس وصف بيانات على الأقل");
      var head = rows[0];
      var data = rows.slice(1).map(function (r) {
        var o = {};
        head.forEach(function (k, i) { o[k.trim()] = r[i] === undefined ? "" : r[i]; });
        return o;
      });
      outBox.textContent = JSON.stringify(data, null, 2);
      say(st, true, "حُوّل " + data.length + " صفًا إلى JSON");
    }
    function toCsv() {
      var parsed;
      try { parsed = JSON.parse(src.value); }
      catch (e) { return say(st, false, "المدخل ليس JSON صالحًا: " + e.message); }
      if (!Array.isArray(parsed) || !parsed.length) return say(st, false, "أدخل مصفوفة كائنات");
      var keys = [];
      parsed.forEach(function (o) {
        Object.keys(o).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
      });
      function cell(v) {
        var s = v === null || v === undefined ? "" : String(v);
        if (s.indexOf('"') > -1 || s.indexOf("\n") > -1 || s.indexOf(delim.value) > -1) {
          return '"' + s.split('"').join('""') + '"';
        }
        return s;
      }
      var lines = [keys.map(cell).join(delim.value)];
      parsed.forEach(function (o) { lines.push(keys.map(function (k) { return cell(o[k]); }).join(delim.value)); });
      outBox.textContent = lines.join("\n");
      say(st, true, "حُوّل " + parsed.length + " سجلًا إلى CSV");
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("CSV أو JSON", src), field("الفاصل", delim),
        row(btn("CSV إلى JSON", toJson, "primary"), btn("JSON إلى CSV", toCsv),
          btn("نسخ الناتج", function () { copyText(outBox.textContent, st); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "الناتج"), outBox)
    ));
    toJson();
  };

  T["responsive-preview"] = function (root) {
    var src = area('<section class="hero">\n  <h1>الأكاديمية الرقمية</h1>\n  <p>اختبر تخطيطك على عروض شاشات مختلفة.</p>\n  <a class="btn" href="#">ابدأ</a>\n</section>\n<style>\nbody{margin:0;font-family:system-ui,sans-serif;background:#0b1020;color:#eef}\n.hero{padding:40px 20px;text-align:center}\n.btn{display:inline-block;margin-top:12px;padding:10px 18px;border-radius:10px;background:#2e7bff;color:#fff}\n</style>', null, 10);
    var sizes = [[375, "جوال صغير"], [414, "جوال كبير"], [768, "لوحي"], [1024, "حاسوب صغير"], [1280, "سطح مكتب"], [0, "عرض كامل"]];
    var st = status(), holder = h("div", { class: "resp-holder" });
    var label = h("div", { class: "tool-head" }, "جوال صغير · 375px");
    var frameEl = h("iframe", { class: "frame preview", srcdoc: "" });
    function run(width, name) {
      var doc = '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + src.value + "</body></html>";
      frameEl.setAttribute("srcdoc", doc);
      frameEl.style.width = width === 0 ? "100%" : width + "px";
      holder.style.width = width === 0 ? "100%" : width + "px";
      label.textContent = name + " · " + (width === 0 ? "عرض كامل" : width + "px");
      say(st, true, "المعاينة محدَّثة");
    }
    root.appendChild(h("div", { class: "tool-col" },
      h("div", { class: "row wrap" }, sizes.map(function (s) {
        return btn(s[1] + " · " + (s[0] === 0 ? "100%" : s[0]), function () { run(s[0], s[1]); }, "ghost");
      })),
      st, label, holder, frameEl, field("الكود", src),
      row(btn("تحديث", function () { run(375, "جوال صغير"); }, "primary"))
    ));
    holder.appendChild(frameEl);
    run(375, "جوال صغير");
  };

  var SNIPPETS = [
    { t: "طلب JSON مع فحص الحالة", d: "معالجة الخطأ قبل قراءة الجسم", c: "async function getJSON(url){\n  const res = await fetch(url, { headers: { Accept: 'application/json' } });\n  if (!res.ok) throw new Error('HTTP ' + res.status);\n  return res.json();\n}" },
    { t: "debounce لحقل البحث", d: "تنفيذ بعد توقف الكتابة", c: "function debounce(fn, wait = 300){\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), wait);\n  };\n}" },
    { t: "تفويض الأحداث", d: "مستمع واحد لقائمة كاملة", c: "list.addEventListener('click', (e) => {\n  const btn = e.target.closest('[data-action]');\n  if (!btn) return;\n  handle(btn.dataset.action, btn.dataset.id);\n});" },
    { t: "نسخ إلى الحافظة", d: "مع بديل للمتصفحات القديمة", c: "async function copy(text){\n  try { await navigator.clipboard.writeText(text); return true; }\n  catch {\n    const ta = document.createElement('textarea');\n    ta.value = text; document.body.append(ta);\n    ta.select(); const ok = document.execCommand('copy');\n    ta.remove(); return ok;\n  }\n}" },
    { t: "عنصر جديد بأمان", d: "بناء عناصر بلا innerHTML", c: "function card(title, body){\n  const el = document.createElement('article');\n  el.className = 'card';\n  const h2 = document.createElement('h2');\n  h2.textContent = title;\n  const p = document.createElement('p');\n  p.textContent = body;\n  el.append(h2, p);\n  return el;\n}" },
    { t: "مهلة لطلب شبكي", d: "إلغاء بعد ثوانٍ محددة", c: "async function fetchWithTimeout(url, ms = 8000){\n  const ctrl = new AbortController();\n  const id = setTimeout(() => ctrl.abort(), ms);\n  try { return await fetch(url, { signal: ctrl.signal }); }\n  finally { clearTimeout(id); }\n}" },
    { t: "تطبيع نص عربي", d: "تجاهل التشكيل للبحث", c: "function normalizeAr(s){\n  return s\n    .replace(/[\\u064B-\\u065F]/g, '')\n    .replace(/[\\u0622\\u0623\\u0625\\u0627]/g, 'ا')\n    .replace(/\\u0649/g, 'ي')\n    .replace(/\\u0629/g, 'ه')\n    .toLowerCase();\n}" },
    { t: "تنسيق الأرقام", d: "فواصل آلية حسب اللغة", c: "const n = 1250000;\nnew Intl.NumberFormat('ar-EG').format(n);\nnew Intl.NumberFormat('en-US').format(n);" }
  ];

  T["snippets"] = function (root) {
    var q = input("", "ابحث في المقاطع…", "text");
    var st = status(), wrap = h("div", { class: "snippet-list" });
    function render() {
      var term = String(q.value).trim().toLowerCase();
      wrap.innerHTML = "";
      var shown = 0;
      SNIPPETS.forEach(function (s) {
        if (term && (s.t + " " + s.d + " " + s.c).toLowerCase().indexOf(term) === -1) return;
        shown++;
        wrap.appendChild(h("details", { class: "snippet" },
          h("summary", null, s.t, h("span", { class: "snippet-d", text: s.d })),
          h("pre", { class: "code-block" }, h("code", { text: s.c })),
          h("div", { class: "row" }, btn("نسخ", function () { copyText(s.c, st); }, "ghost"))));
      });
      if (!shown) wrap.appendChild(h("p", { class: "hint", text: "لا مقاطع تطابق البحث." }));
      say(st, true, "المقاطع المعروضة: " + shown + " من " + SNIPPETS.length);
    }
    q.addEventListener("input", render);
    root.appendChild(h("div", { class: "tool-col" }, field("بحث", q), st, wrap));
    render();
  };
})(window);
