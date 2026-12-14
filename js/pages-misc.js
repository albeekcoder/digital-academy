/* التواصل والأسئلة والقاموس و404 */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, t = DA.t, D = DA.D;
  var useState = DA.useState;

  DA.pages.contact = function () {
    var pair = useState({ name: "", email: "", subject: "", message: "", done: false });
    var s = pair[0], set = pair[1];
    function upd(k, v) {
      var next = Object.assign({}, s);
      next[k] = v; next.done = false;
      set(next);
    }
    var errs = [];
    if (s.done) {
      if (!s.name.trim()) errs.push("الاسم مطلوب");
      if (s.email.indexOf("@") < 1 || s.email.indexOf(".") < 3) errs.push("البريد غير صالح");
      if (s.message.trim().length < 10) errs.push("الرسالة قصيرة جدًا");
    }
    var text = "الموضوع: " + (s.subject || "استفسار عن الأكاديمية") + "\nمن: " + s.name + " <" + s.email + ">\n\n" + s.message;

    function line(label, key, multi) {
      return el("label", { className: "fld", key: key },
        el("span", { className: "fld-label" }, label),
        multi
          ? el("textarea", { className: "inp", rows: 6, value: s[key], onInput: function (e) { upd(key, e.target.value); } })
          : el("input", { className: "inp", value: s[key], onInput: function (e) { upd(key, e.target.value); } }));
    }

    return el("div", { className: "page narrow" },
      el("h1", null, t("contact")),
      el("p", { className: "lede" }, "لا يوجد خادم يستقبل الرسائل في هذه المرحلة، لذلك لا يرسل النموذج شيئًا من نفسه. املأ الحقول ثم انسخ الرسالة الجاهزة وأرسلها عبر حساب GitHub أدناه."),
      el("div", { className: "tool-col" },
        line("الاسم", "name"), line("البريد", "email"), line("الموضوع", "subject"),
        line("الرسالة", "message", true),
        el("div", { className: "row" },
          el("button", {
            className: "btn btn-primary",
            onClick: function () { var n = Object.assign({}, s); n.done = true; set(n); }
          }, "جهّز الرسالة"),
          el("button", {
            className: "btn",
            onClick: function () {
              if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
            }
          }, t("copy"))),
        s.done && errs.length ? el("p", { className: "status", "data-kind": "err" }, errs.join(" · ")) : null,
        s.done && !errs.length ? el("pre", { className: "code-block" }, text) : null),
      el("h2", null, "قنوات أخرى"),
      el("ul", { className: "list" },
        el("li", null, el("a", { href: "https://github.com/albeekcoder" }, "حساب GitHub: albeekcoder")),
        el("li", null, el("a", { href: "https://github.com/albeekcoder/digital-academy/issues" }, "صفحة المشكلات في مستودع الأكاديمية"))));
  };

  DA.pages.faq = function () {
    return el("div", { className: "page narrow" },
      el("h1", null, t("faq")),
      el("div", { className: "faq" }, D.faq.map(function (f, i) {
        return el("details", { className: "faq-item", key: i },
          el("summary", null, f.q), el("p", null, f.a));
      })));
  };

  DA.pages.glossary = function () {
    var pair = useState("");
    var q = pair[0], setQ = pair[1];
    var term = DA.norm(q);
    var items = D.glossary.filter(function (g) {
      return !term || DA.norm(g.t).indexOf(term) !== -1 || g.en.toLowerCase().indexOf(term) !== -1 || DA.norm(g.d).indexOf(term) !== -1;
    });
    return el("div", { className: "page narrow" },
      el("h1", null, t("glossary")),
      el("p", { className: "lede" }, D.glossary.length + " مصطلحًا بالعربية مع المقابل الإنجليزي وتعريف قصير."),
      el("label", { className: "fld" }, el("span", { className: "fld-label" }, t("search")),
        el("input", { className: "inp", value: q, onInput: function (e) { setQ(e.target.value); } })),
      el("div", { className: "glossary" }, items.length ? items.map(function (g, i) {
        return el("div", { className: "term-card", key: i },
          el("div", { className: "term-head" }, el("strong", null, g.t), el("span", { className: "en" }, g.en)),
          el("p", null, g.d));
      }) : el("p", { className: "hint" }, t("noResults"))));
  };

  DA.pages.notFound = function () {
    return el("div", { className: "page narrow center" },
      el("h1", { className: "big" }, "404"),
      el("p", { className: "lede" }, "هذه الصفحة غير موجودة. قد يكون الرابط قديمًا أو مكتوبًا بخطأ."),
      el("div", { className: "row center-row" },
        el("a", { className: "btn btn-primary", href: "#/" }, t("home")),
        el("a", { className: "btn", href: "#/courses" }, t("courses")),
        el("a", { className: "btn", href: "#/tools" }, t("tools"))));
  };
})(window);
