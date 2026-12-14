/* البحث الفوري */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, t = DA.t;
  var useState = DA.useState;

  var LABEL = { course: "course", lesson: "lesson", tool: "tool", article: "article", term: "term", section: "sections" };

  DA.Search = function (props) {
    var pair = useState([]);
    var results = pair[0], setResults = pair[1];
    function change(e) {
      setResults(DA.search(e.target.value));
    }
    return el("div", {
      className: "overlay",
      onClick: function (e) { if (e.target.className === "overlay") props.close(); }
    },
      el("div", { className: "search-box" },
        el("input", {
          className: "inp search-input", autoFocus: true,
          placeholder: t("searchPlaceholder"), onInput: change
        }),
        el("p", { className: "hint small" }, "اكتب للبحث الفوري في " + DA.index.length + " عنصرًا: دورات، دروس، أدوات، مقالات، مصطلحات."),
        el("div", { className: "search-results" }, results.map(function (r, i) {
          return el("a", {
            className: "search-item", href: r.hash, key: i,
            onClick: function () { props.close(); }
          },
            el("span", { className: "badge soft" }, t(LABEL[r.kind] || "tool")),
            el("strong", null, r.title),
            el("span", { className: "meta" }, r.desc));
        }))));
  };
})(window);
