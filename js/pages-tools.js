/* مكتبة الأدوات وصفحة الأداة */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, ui = DA.ui, t = DA.t, D = DA.D;
  var useState = DA.useState, useEffect = DA.useEffect, useRef = DA.useRef;

  var CATS = [["all", "الكل"], ["dev", "تطوير"], ["text", "نصوص"], ["data", "بيانات"],
    ["convert", "تحويل"], ["design", "تصميم"], ["security", "أمان"]];

  DA.pages.tools = function () {
    var pair = useState("all");
    var cat = pair[0], setCat = pair[1];
    var shown = cat === "all" ? D.tools : D.tools.filter(function (x) { return x.cat === cat; });
    return el("div", { className: "page narrow" },
      el("h1", null, t("tools")),
      el("p", { className: "lede" }, D.tools.length + " أداة تعمل بالكامل داخل متصفحك: لا خادم، لا حساب، ولا تُرسل بياناتك."),
      el("div", { className: "row wrap filters" }, CATS.map(function (p) {
        return el("button", {
          key: p[0], className: "pill btn-filter" + (cat === p[0] ? " on" : ""),
          onClick: function () { setCat(p[0]); }
        }, p[1]);
      })),
      el("div", { className: "grid-tools" }, shown.map(ui.toolCard)));
  };

  DA.pages.tool = function (props) {
    var x = DA.toolById(props.id);
    var ref = useRef(null);
    useEffect(function () {
      if (!x || !ref.current || !global.DAToolsCore) return;
      var cleanup = global.DAToolsCore.mount(x.id, ref.current);
      return function () { if (typeof cleanup === "function") cleanup(); };
    }, [props.id]);
    if (!x) return DA.pages.notFound();
    var related = D.tools.filter(function (o) { return o.cat === x.cat && o.id !== x.id; }).slice(0, 4);
    return el("div", { className: "page narrow" },
      el("a", { className: "crumb", href: "#/tools" }, t("tools") + " →"),
      el("div", { className: "tool-head-block" },
        el("div", { className: "tool-icon" }, ui.icon(x.icon)),
        el("div", null, el("h1", null, x.name), el("p", { className: "lede" }, x.desc))),
      el("section", { className: "tool-shell", ref: ref }),
      el("p", { className: "hint" }, "تعمل هذه الأداة داخل الصفحة فقط؛ إن أعدت تحميل الصفحة فقدت ما كتبته، ولا يُحفظ شيء على أي خادم."),
      el("div", { className: "row wrap" }, related.map(function (o) {
        return el("a", { className: "pill", href: "#/tools/" + o.id, key: o.id }, o.name);
      })));
  };
})(window);
