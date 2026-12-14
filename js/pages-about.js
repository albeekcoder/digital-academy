/* عن الأكاديمية والأقسام */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, ui = DA.ui, t = DA.t, D = DA.D;

  DA.pages.about = function () {
    return el("div", { className: "page narrow" },
      el("h1", null, "عن الأكاديمية"),
      el("p", { className: "lede" }, D.site.description),
      el("h2", null, "لماذا وُجدت"),
      el("p", null, "معظم المحتوى التعليمي يشرح المفاهيم وينتهي قبل أن يبني المتعلّم شيئًا. هنا نعكس الترتيب: كل درس يشرح فكرة واحدة بقدر ما يكفي لتجربتها في الصفحة، وكل دورة تنتهي بأثر ملموس."),
      el("h2", null, "كيف تعمل"),
      el("ul", { className: "list" },
        el("li", null, "بلا حساب: التقدّم والمفضلة يُحفظان في متصفحك فقط."),
        el("li", null, "بلا إرسال بيانات: كل أداة تعمل داخل الصفحة، ولا تُرسل ما تكتبه إلى أي خادم."),
        el("li", null, "بلا ادعاءات: لا شهادات معتمدة، ولا مدرّبون وهميون، ولا أرقام مختلقة."),
        el("li", null, "بلا محتوى منسوخ: كل نص مكتوب لهذا الموقع ويُراجع بمراجعات نصية واضحة.")),
      el("h2", null, "حدود واضحة"),
      el("p", null, D.site.note),
      el("div", { className: "card" }, el("h3", null, "بيانات الموقع كما هي"),
        el("ul", { className: "list tight" },
          el("li", null, "الأقسام: " + D.site.sections + " · الدورات: " + D.site.courses),
          el("li", null, "الدروس: " + D.site.lessons + " · الأدوات: " + D.site.tools),
          el("li", null, "المقالات: " + D.articles.length + " · مصطلحات القاموس: " + D.glossary.length))));
  };

  DA.pages.sections = function () {
    var cards = D.sections.map(function (s) {
      var list = D.courses.filter(function (c) { return c.section === s.id; });
      return el("div", { className: "card", key: s.id },
        el("div", { className: "card-top" }, ui.badge(list.length + " " + t("courses"), "soft")),
        el("h3", null, s.title), el("p", null, s.desc),
        el("div", { className: "row wrap" }, list.map(function (c) {
          return el("a", { className: "pill", href: "#/course/" + c.id, key: c.id }, c.title);
        })));
    });
    return el("div", { className: "page narrow" },
      el("h1", null, t("sections")),
      el("p", { className: "lede" }, "ستة أقسام تغطي الطريق من أول وسم HTML إلى بناء واجهة آمنة تعرض بيانات حقيقية."),
      el("div", { className: "grid-cards" }, cards));
  };
})(window);
