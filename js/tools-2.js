/* محرر Markdown — الأكاديمية الرقمية */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var h = C.h, field = C.field, area = C.area, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText, esc = C.esc;
  var T = C.T;
  var Q = String.fromCharCode(96);

  function wrap(text, marker, tag) {
    var parts = text.split(marker);
    if (parts.length < 2) return text;
    var res = [];
    for (var i = 0; i < parts.length; i++) {
      res.push(i % 2 === 1 ? "<" + tag + ">" + parts[i] + "</" + tag + ">" : parts[i]);
    }
    return res.join("");
  }

  function inline(s) {
    var t = esc(s);
    t = wrap(t, Q, "code");
    t = wrap(t, "**", "strong");
    t = wrap(t, "*", "em");
    return t;
  }

  function mdToHtml(src) {
    var lines = String(src).replace(/\r\n/g, "\n").split("\n");
    var res = [], list = null, inCode = false, block = [];
    function closeList() { if (list) { res.push("</" + list + ">"); list = null; } }
    var fence = Q + Q + Q;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.indexOf(fence) === 0) {
        if (inCode) { res.push("<pre><code>" + esc(block.join("\n")) + "</code></pre>"); block = []; inCode = false; }
        else { closeList(); inCode = true; }
        continue;
      }
      if (inCode) { block.push(line); continue; }
      if (line.trim() === "") { closeList(); continue; }
      var level = 0;
      while (line.charAt(level) === "#" && level < 4) level++;
      if (level > 0 && line.charAt(level) === " ") {
        closeList();
        res.push("<h" + level + ">" + inline(line.slice(level + 1)) + "</h" + level + ">");
        continue;
      }
      var trimmed = line.replace(/^\s+/, "");
      if (trimmed.indexOf("- ") === 0 || trimmed.indexOf("* ") === 0) {
        if (list !== "ul") { closeList(); res.push("<ul>"); list = "ul"; }
        res.push("<li>" + inline(trimmed.slice(2)) + "</li>");
        continue;
      }
      if (trimmed.indexOf("> ") === 0) {
        closeList();
        res.push("<blockquote>" + inline(trimmed.slice(2)) + "</blockquote>");
        continue;
      }
      if (trimmed === "---") { closeList(); res.push("<hr>"); continue; }
      closeList();
      res.push("<p>" + inline(line) + "</p>");
    }
    if (inCode) res.push("<pre><code>" + esc(block.join("\n")) + "</code></pre>");
    closeList();
    return res.join("\n");
  }
  C.mdToHtml = mdToHtml;

  T["markdown-editor"] = function (root) {
    var sample = ["# عنوان", "", "فقرة تحوي **نصًا عريضًا** و*nصًا مائلًا*.", "", "- عنصر", "- عنصر آخر", "", "> اقتباس قصير."].join("\n");
    var src = area(sample, null, 12);
    var st = status(), view = h("div", { class: "md-view" }), codeOut = out("");
    function run() {
      var htmlText = mdToHtml(src.value);
      view.innerHTML = htmlText;
      codeOut.textContent = htmlText;
      say(st, true, "تم التحويل · " + src.value.split(/\s+/).filter(Boolean).length + " كلمة");
    }
    var t = null;
    src.addEventListener("input", function () { clearTimeout(t); t = setTimeout(run, 350); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("Markdown", src),
        row(btn("تحويل", run, "primary"), btn("نسخ HTML", function () { copyText(codeOut.textContent, st); }), btn("نسخ Markdown", function () { copyText(src.value, st); })), st),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعاينة"), view,
        h("details", { class: "fold" }, h("summary", null, "كود HTML الناتج"), codeOut))
    ));
    run();
  };
})(window);
