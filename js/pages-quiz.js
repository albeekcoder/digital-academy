/* الاختبار القصير */
(function (global) {
  "use strict";
  var DA = global.DA, el = DA.ui.el, t = DA.t;
  var useState = DA.useState;

  DA.Quiz = function (props) {
    var course = props.course, lesson = props.lesson;
    var saved = (DA.store.quiz[course.id] || {})[lesson.id] || null;
    var pick = useState(null), res = useState(saved);
    var choice = pick[0], setChoice = pick[1];
    var result = res[0], setResult = res[1];

    function check() {
      var ok = choice === lesson.quiz.a;
      var entry = { ok: ok, at: new Date().toISOString() };
      DA.store.quiz[course.id] = DA.store.quiz[course.id] || {};
      DA.store.quiz[course.id][lesson.id] = entry;
      setResult(entry);
      if (ok) DA.markDone(course.id, lesson.id, true); else DA.save();
    }

    return el("div", { className: "quiz" },
      el("p", { className: "quiz-q" }, el("strong", null, t("quiz") + ": "), lesson.quiz.q),
      el("div", { className: "row wrap" }, lesson.quiz.o.map(function (opt, i) {
        return el("button", {
          key: i,
          className: "pill btn-filter" + (choice === i ? " on" : ""),
          onClick: function () { setChoice(i); setResult(null); }
        }, opt);
      })),
      el("div", { className: "row" },
        el("button", { className: "btn btn-primary", disabled: choice === null, onClick: check }, t("check")),
        result ? el("span", { className: "quiz-res " + (result.ok ? "ok" : "bad") }, result.ok ? t("correct") : t("wrong")) : null),
      result ? el("p", { className: "quiz-e" }, lesson.quiz.e) : null);
  };
})(window);
