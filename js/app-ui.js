/* مساعدات الواجهة */
(function (global) {
  var DA = global.DA;
  function el(tag, props) {
    var kids = Array.prototype.slice.call(arguments, 2);
    return React.createElement.apply(null, [tag, props || null].concat(kids));
  }
  function icon(name) {
    return el("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
      el("path", { d: DA.PATHS[name] || DA.PATHS.code }));
  }
  function badge(text, kind) { return el("span", { className: "badge " + (kind || "") }, text); }
  function bar(value) {
    return el("div", { className: "bar", role: "progressbar", "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": 100 },
      el("span", { style: { width: value + "%" } }));
  }
  function courseCard(c) {
    var s = DA.sectionById(c.section);
    return el("a", { className: "card", href: "#/course/" + c.id, key: c.id },
      el("div", { className: "card-top" }, badge(s ? s.title : "", "soft"), badge(c.level, "ghost")),
      el("h3", null, c.title),
      el("p", null, c.desc),
      el("div", { className: "meta" },
        el("span", null, c.lessons.length + " " + DA.t("lessons")),
        el("span", null, c.minutes + " " + DA.t("minutes")),
        el("span", null, DA.pct(c) + "%")),
      bar(DA.pct(c)));
  }
  function toolCard(x) {
    return el("a", { className: "card tool-card", href: "#/tools/" + x.id, key: x.id },
      el("div", { className: "tool-icon" }, icon(x.icon)),
      el("h3", null, x.name),
      el("p", null, x.desc));
  }
  DA.ui = { el: el, icon: icon, badge: badge, bar: bar, courseCard: courseCard, toolCard: toolCard };
})(window);
