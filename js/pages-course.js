/* تفاصيل الدورة */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, ui = DA.ui, t = DA.t;
  var useState = DA.useState, useEffect = DA.useEffect;

  DA.pages.course = function (props) {
    var c = DA.courseById(props.id);
    var open = useState(props.lessonId || null);
    var openId = open[0], setOpenId = open[1];
    useEffect(function () {
      if (c) { DA.store.last = { courseId: c.id, lessonId: openId }; DA.save(); }
    }, [openId]);

    if (!c) return DA.pages.notFound();
    var s = DA.sectionById(c.section);
    var lesson = null, idx = -1;
    c.lessons.forEach(function (l, i) { if (l.id === openId) { lesson = l; idx = i; } });

    var head = el("header", { className: "course-head" },
      el("a", { className: "crumb", href: "#/courses" }, t("courses") + " →"),
      el("div", { className: "card-top" }, ui.badge(s ? s.title : "", "soft"),
        ui.badge(c.level, "ghost"), ui.badge(c.lessons.length + " " + t("lessons"), "ghost")),
      el("h1", null, c.title),
      el("p", { className: "lede" }, c.desc),
      el("div", { className: "row" },
        el("button", {
          className: "btn" + (DA.isFav(c.id) ? " btn-primary" : ""),
          onClick: function () { DA.toggleFav(c.id); }
        }, DA.isFav(c.id) ? "★ " + t("favorites") : "☆ " + t("favorite")),
        el("span", { className: "meta" }, t("progress") + ": " + DA.doneCount(c) + "/" + c.lessons.length + " (" + DA.pct(c) + "%)")),
      ui.bar(DA.pct(c)),
      el("p", { className: "hint" }, el("strong", null, t("outcome") + ": "), c.outcome));

    var items = c.lessons.map(function (l, i) {
      var done = (DA.store.done[c.id] || {})[l.id];
      var q = (DA.store.quiz[c.id] || {})[l.id];
      var body = null;
      if (openId === l.id) {
        body = el("div", { className: "lesson-body" },
          l.body.map(function (p, k) {
            return p.indexOf("•") === 0
              ? el("p", { className: "bullet", key: k }, p.replace("•", "").trim())
              : el("p", { key: k }, p);
          }),
          el(DA.Quiz, { course: c, lesson: l }),
          el("div", { className: "row" },
            i > 0 ? el("button", { className: "btn", onClick: function () { setOpenId(c.lessons[i - 1].id); } }, t("prev")) : null,
            i < c.lessons.length - 1 ? el("button", {
              className: "btn btn-primary",
              onClick: function () { DA.markDone(c.id, l.id, true); setOpenId(c.lessons[i + 1].id); }
            }, t("next")) : el("span", { className: "hint" }, "آخر درس في هذه الدورة.")));
      }
      return el("li", { className: "lesson" + (openId === l.id ? " open" : ""), key: l.id },
        el("div", { className: "lesson-head" },
          el("button", { className: "lesson-title", onClick: function () { setOpenId(openId === l.id ? null : l.id); } },
            el("span", { className: "lesson-num" }, String(i + 1)),
            el("span", null, l.title),
            el("span", { className: "lesson-min" }, l.min + " " + t("minutes"))),
          el("div", { className: "row tight" },
            q ? el("span", { className: "tag " + (q.ok ? "ok" : "bad") }, q.ok ? "✓" : "×") : null,
            el("button", {
              className: "chip" + (done ? " on" : ""),
              onClick: function () { DA.markDone(c.id, l.id, !done); }
            }, done ? "✓ " + t("done") : t("notDone")))),
        body);
    });

    return el("div", { className: "page narrow" }, head, el("ol", { className: "lessons" }, items));
  };
})(window);
