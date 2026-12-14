/* الراوتر والهيكل والتشغيل */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, t = DA.t, D = DA.D;
  var useState = DA.useState, useEffect = DA.useEffect;

  function parse() {
    var raw = (location.hash || "#/").replace(/^#\/?/, "");
    var p = raw.split("/").filter(Boolean);
    if (!p.length) return { name: "home" };
    var one = { about: 1, sections: 1, courses: 1, tracks: 1, tools: 1, ai: 1, blog: 1, contact: 1, faq: 1, glossary: 1 };
    if (p[0] === "course" && p[1]) return { name: "course", id: p[1], lessonId: p[2] || null };
    if (p[0] === "tools" && p[1]) return { name: "tool", id: p[1] };
    if (p[0] === "blog" && p[1]) return { name: "article", id: p[1] };
    if (one[p[0]] && p.length === 1) return { name: p[0] };
    return { name: "notFound" };
  }

  var NAV = [["home", "#/"], ["about", "#/about"], ["sections", "#/sections"], ["courses", "#/courses"],
    ["tracks", "#/tracks"], ["tools", "#/tools"], ["ai", "#/ai"], ["blog", "#/blog"],
    ["glossary", "#/glossary"], ["faq", "#/faq"], ["contact", "#/contact"]];

  var META = {
    home: ["الرئيسية", D.site.description],
    about: ["عن الأكاديمية", "منهج الأكاديمية: محتوى أصلي، أدوات تعمل في المتصفح، وحدود واضحة."],
    sections: ["الأقسام", "ستة أقسام من تطوير الويب إلى الأمان والبيانات والذكاء الاصطناعي."],
    courses: ["الدورات", "دورات قصيرة في الويب والبيانات والأمان والذكاء الاصطناعي."],
    tracks: ["المسارات", "ثلاثة مسارات تحدد من أين تبدأ وماذا تترك لاحقًا."],
    tools: ["مكتبة الأدوات", "أدوات مطوّر تعمل بالكامل في المتصفح."],
    ai: ["الذكاء الاصطناعي", "استخدام النماذج كمساعد مراجعة مع تحقق وحدود خصوصية."],
    blog: ["المدونة", "مقالات قصيرة عن التعلّم والأداء والأمان."],
    contact: ["تواصل معنا", "قنوات التواصل والإبلاغ عن خطأ."],
    faq: ["الأسئلة الشائعة", "أسئلة عن الشهادات والخصوصية والتقدّم."],
    glossary: ["قاموس المصطلحات", "مصطلحات الويب بالعربية مع المقابل الإنجليزي."],
    notFound: ["صفحة غير موجودة", "الصفحة المطلوبة غير موجودة في الأكاديمية الرقمية."]
  };

  function build(route) {
    var P = DA.pages;
    try {
      if (route.name === "course") return el(P.course, { id: route.id, lessonId: route.lessonId });
      if (route.name === "tool") return el(P.tool, { id: route.id });
      if (route.name === "article") return el(P.article, { id: route.id });
      if (P[route.name]) return el(P[route.name]);
    } catch (e) {
      if (global.console) console.error(e);
      return el("div", { className: "page narrow center" }, el("h1", null, "تعذّر عرض هذه الصفحة"),
        el("p", { className: "hint" }, String(e && e.message || "")));
    }
    return el(P.notFound);
  }

  function header(route, openSearch) {
    return el("header", { className: "site-head" },
      el("a", { className: "brand", href: "#/" },
        el("span", { className: "brand-mark" }, "أ"),
        el("span", { className: "brand-text" }, el("strong", null, D.site.name), el("small", null, D.site.nameEn))),
      el("nav", { className: "nav", "aria-label": "التنقل" }, NAV.map(function (n) {
        var on = route.name === n[0];
        return el("a", { className: "nav-link" + (on ? " on" : ""), href: n[1], key: n[0] }, t(n[0]));
      })),
      el("div", { className: "head-actions" },
        el("button", { className: "icon-btn", "aria-label": t("search"), onClick: function () { openSearch(true); } }, "⌕"),
        el("button", { className: "icon-btn", "aria-label": t("theme"), onClick: function () { DA.store.theme = DA.store.theme === "dark" ? "light" : "dark"; DA.save(); } }, DA.store.theme === "dark" ? "☀" : "☾"),
        el("button", { className: "icon-btn lang", onClick: function () { DA.store.lang = DA.store.lang === "ar" ? "en" : "ar"; DA.save(); } }, t("lang"))));
  }

  function footer() {
    return el("footer", { className: "site-foot" },
      el("div", { className: "foot-col" }, el("strong", null, D.site.name),
        el("p", null, t("footerNote")), el("p", { className: "small" }, D.site.note)),
      el("div", { className: "foot-col" }, el("strong", null, "روابط"),
        el("a", { href: "#/courses" }, t("courses")),
        el("a", { href: "#/tools" }, t("tools")),
        el("a", { href: "#/glossary" }, t("glossary")),
        el("a", { href: "#/about" }, t("about"))),
      el("div", { className: "foot-col" }, el("strong", null, t("footprints")),
        el("p", { className: "small" }, D.site.sections + " أقسام · " + D.site.courses + " دورات · " + D.site.lessons + " درسًا · " + D.site.tools + " أداة · " + D.articles.length + " مقالات"),
        el("p", { className: "small" }, t("results") + ": " + Object.keys(DA.store.quiz).reduce(function (n, k) { return n + Object.keys(DA.store.quiz[k]).length; }, 0)),
        el("button", { className: "btn small", onClick: function () {
          if (!global.confirm("سيُمسح التقدّم ونتائج الاختبارات والمفضلة من هذا المتصفح. المتابعة؟")) return;
          DA.store.done = {}; DA.store.quiz = {}; DA.store.fav = []; DA.store.last = null; DA.save();
        } }, t("reset"))));
  }

  function App() {
    DA.useStore();
    var tick = useState(0), setTick = tick[1];
    var box = useState(false), isOpen = box[0], setOpen = box[1];
    var route = parse();
    useEffect(function () {
      var f = function () { setTick(Date.now()); };
      global.addEventListener("hashchange", f);
      return function () { global.removeEventListener("hashchange", f); };
    }, []);
    useEffect(function () {
      document.documentElement.setAttribute("dir", DA.store.lang === "en" ? "ltr" : "rtl");
      document.documentElement.setAttribute("lang", DA.store.lang);
      document.documentElement.setAttribute("data-theme", DA.store.theme);
    }, [DA.store.lang, DA.store.theme]);
    useEffect(function () {
      var m = META[route.name] || META.notFound;
      var title = m[0], desc = m[1];
      if (route.name === "course") { var c = DA.courseById(route.id); if (c) { title = c.title; desc = c.desc; } }
      if (route.name === "article") { var a = DA.articleById(route.id); if (a) { title = a.title; desc = a.excerpt; } }
      if (route.name === "tool") { var x = DA.toolById(route.id); if (x) { title = x.name; desc = x.desc; } }
      DA.setMeta(title, desc, location.hash.replace(/^#/, ""));
    }, [route.name, route.id, DA.store.lang]);

    return el("div", { className: "app" },
      header(route, setOpen),
      isOpen ? el(DA.Search, { close: function () { setOpen(false); } }) : null,
      el("main", { id: "main" }, build(route)),
      footer());
  }

  ReactDOM.createRoot(document.getElementById("root")).render(el(App));
})(window);
