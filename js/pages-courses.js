/* الدورات والمسارات */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, ui = DA.ui, t = DA.t, D = DA.D;
  var useState = DA.useState;

  DA.pages.courses = function () {
    var pair = useState("all");
    var level = pair[0], setLevel = pair[1];
    var levels = ["all"];
    D.courses.forEach(function (c) { if (levels.indexOf(c.level) === -1) levels.push(c.level); });
    var shown = level === "all" ? D.courses : D.courses.filter(function (c) { return c.level === level; });
    var favs = DA.store.fav.map(DA.courseById).filter(Boolean);
    return el("div", { className: "page narrow" },
      el("h1", null, t("courses")),
      el("p", { className: "lede" }, D.site.courses + " دورات و" + D.site.lessons + " درسًا مع اختبار قصير لكل درس."),
      el("div", { className: "row wrap filters" }, levels.map(function (l) {
        return el("button", {
          key: l, className: "pill btn-filter" + (level === l ? " on" : ""),
          onClick: function () { setLevel(l); }
        }, l === "all" ? "الكل" : l);
      })),
      el("div", { className: "grid-cards" }, shown.map(ui.courseCard)),
      favs.length ? el("section", { className: "block" },
        el("h2", null, t("favorites")),
        el("div", { className: "grid-cards" }, favs.map(ui.courseCard))) : null);
  };

  DA.pages.tracks = function () {
    return el("div", { className: "page narrow" },
      el("h1", null, t("tracks")),
      el("p", { className: "lede" }, "المسار ترتيب مقصود لدورات موجودة، لا مجموعة جديدة. اختر مسارًا لتعرف من أين تبدأ."),
      el("div", { className: "grid-cards" }, D.tracks.map(function (tr) {
        var done = 0, total = 0;
        tr.courses.forEach(function (id) {
          var c = DA.courseById(id);
          if (c) { done += DA.doneCount(c); total += c.lessons.length; }
        });
        return el("div", { className: "card", key: tr.id },
          el("div", { className: "card-top" }, ui.badge(tr.weeks + " أسابيع", "soft"),
            ui.badge(Math.round((done / total) * 100) + "%", "ghost")),
          el("h3", null, tr.title), el("p", null, tr.desc),
          el("ol", { className: "path" }, tr.courses.map(function (id) {
            var c = DA.courseById(id);
            return c ? el("li", { key: id }, el("a", { href: "#/course/" + c.id }, c.title)) : null;
          })),
          el("p", { className: "hint" }, el("strong", null, t("outcome") + ": "), tr.outcome));
      })));
  };
})(window);
