/* الرئيسية */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, ui = DA.ui, t = DA.t, D = DA.D;

  DA.pages.home = function () {
    var last = DA.store.last && DA.courseById(DA.store.last.courseId);
    var hero = el("section", { className: "hero" },
      el("div", { className: "hero-bg" }),
      el("div", { className: "hero-inner" },
        el("span", { className: "eyebrow" }, D.site.name + " · " + D.site.year),
        el("h1", null, D.site.tagline),
        el("p", { className: "lede" }, D.site.description),
        el("div", { className: "row" },
          el("a", { className: "btn btn-primary", href: "#/courses" }, t("start")),
          el("a", { className: "btn", href: "#/tools" }, t("tools"))),
        last ? el("a", { className: "resume", href: "#/course/" + last.id },
          el("span", { className: "resume-label" }, t("continue")),
          el("strong", null, last.title),
          el("span", { className: "resume-pct" }, DA.pct(last) + "%")) : null));

    function stat(n, label) {
      return el("div", { className: "stat" }, el("strong", null, String(n)), el("span", null, label));
    }
    var stats = el("section", { className: "stats-strip" },
      stat(D.site.courses, t("courses")), stat(D.site.lessons, t("lessons")),
      stat(D.site.tools, t("tools")), stat(DA.totalDone(), t("done")));

    var bento = el("section", { className: "bento" },
      el("a", { className: "bento-cell span2 gradient-a", href: "#/courses" },
        el("span", { className: "eyebrow" }, t("courses")),
        el("h2", null, "ست دورات قصيرة، كل درس ينتهي بشيء تجرّبه"),
        el("p", null, "HTML وCSS، جافاسكربت، أدوات المتصفح، البيانات، الأمان، والذكاء الاصطناعي التطبيقي."),
        el("span", { className: "bento-link" }, t("viewAll"))),
      el("a", { className: "bento-cell gradient-b", href: "#/tools" },
        el("span", { className: "eyebrow" }, t("tools")),
        el("h3", null, D.site.tools + " أداة تعمل في متصفحك"),
        el("p", null, "منسّق JSON، مختبر تعابير، مولّد QR، مولّد بصمات، وأكثر: بلا إرسال بياناتك.")),
      el("a", { className: "bento-cell gradient-c", href: "#/tracks" },
        el("span", { className: "eyebrow" }, t("tracks")),
        el("h3", null, "مسارات جاهزة بدل ترتيب عشوائي"),
        el("p", null, "ثلاثة مسارات تحدد ترتيب الدورات والأثر المتوقع من كل واحد.")));

    var courses = el("section", { className: "block" },
      el("div", { className: "block-head" }, el("h2", null, t("courses")),
        el("a", { className: "more", href: "#/courses" }, t("viewAll"))),
      el("div", { className: "grid-cards" }, D.courses.slice(0, 3).map(ui.courseCard)));

    var tools = el("section", { className: "block" },
      el("div", { className: "block-head" }, el("h2", null, t("tools")),
        el("a", { className: "more", href: "#/tools" }, t("viewAll"))),
      el("div", { className: "grid-tools" }, D.tools.slice(0, 6).map(ui.toolCard)));

    return el("div", { className: "page" }, hero, stats, bento, courses, tools);
  };
})(window);
