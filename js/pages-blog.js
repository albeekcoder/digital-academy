/* الذكاء الاصطناعي والمدونة والمقال */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, ui = DA.ui, t = DA.t, D = DA.D;

  DA.pages.ai = function () {
    var course = DA.courseById("ai-for-developers");
    function point(title, text) {
      return el("div", { className: "card", key: title }, el("h3", null, title), el("p", null, text));
    }
    return el("div", { className: "page narrow" },
      el("h1", null, "الذكاء الاصطناعي في العمل اليومي"),
      el("p", { className: "lede" }, "صفحة موقف لا صفحة أدوات: كيف نستخدم النماذج بما يزيد الجودة بدل أن يزيد الثقة في مخرجات غير متحقَّق منها."),
      el("h2", null, "ثلاث قواعد"),
      el("ul", { className: "list" },
        el("li", null, el("strong", null, "الطلب محدّد: "), "مهمة وسياق وقيود وشكل مخرج."),
        el("li", null, el("strong", null, "التحقق بشري: "), "كل رقم أو رابط يُفحص؛ النموذج لا يشغّل الكود الذي يكتبه."),
        el("li", null, el("strong", null, "أقل بيانات: "), "لا أسماء عملاء ولا مفاتيح في أي أداة خارجية.")),
      el("h2", null, "أين يفيد فعلًا"),
      el("div", { className: "grid-cards" },
        point("شرح ومراجعة", "اطلب الحالات التي تفشل فيها دالة بدل بديل كامل."),
        point("اختبارات أولية", "حالات للفراغ والقيم السالبة والنصوص الطويلة، ثم شغّلها بنفسك."),
        point("أتمتة صغيرة", "تحويل جدول إلى JSON أو توليد أسماء ملفات، مع تحقق سريع.")),
      el("h2", null, "أين لا يفيد"),
      el("p", null, "الأرقام المالية والمعلومات الطبية والادعاءات القانونية وأي حقيقة تحتاج مصدرًا مسؤولًا."),
      course ? el("div", { className: "card" }, el("h3", null, t("course")),
        el("p", null, course.desc),
        el("a", { className: "btn btn-primary", href: "#/course/" + course.id }, course.title)) : null);
  };

  DA.pages.blog = function () {
    return el("div", { className: "page narrow" },
      el("h1", null, t("blog")),
      el("p", { className: "lede" }, "مقالات قصيرة عن التعلّم والأداء والأمان، مكتوبة من تجربة العمل."),
      el("div", { className: "grid-cards" }, D.articles.map(function (a) {
        return el("a", { className: "card", href: "#/blog/" + a.id, key: a.id },
          el("div", { className: "card-top" }, ui.badge(a.category, "soft"), ui.badge(a.minutes + " " + t("minutes"), "ghost")),
          el("h3", null, a.title), el("p", null, a.excerpt), el("span", { className: "meta" }, a.date));
      })));
  };

  DA.pages.article = function (props) {
    var a = DA.articleById(props.id);
    if (!a) return DA.pages.notFound();
    return el("div", { className: "page narrow prose" },
      el("a", { className: "crumb", href: "#/blog" }, t("blog") + " →"),
      el("h1", null, a.title),
      el("div", { className: "card-top" }, ui.badge(a.category, "soft"), ui.badge(a.date, "ghost")),
      a.body.map(function (p, i) {
        if (p.indexOf("##") === 0) return el("h2", { key: i }, p.replace("##", "").trim());
        if (p.indexOf("•") === 0) return el("p", { className: "bullet", key: i }, p.replace("•", "").trim());
        return el("p", { key: i }, p);
      }));
  };
})(window);
