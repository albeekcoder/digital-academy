/* نواة التطبيق — الأكاديمية الرقمية */
(function (global) {
  "use strict";
  var D = global.DA_DATA;
  var html = htm.bind(React.createElement);
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
  var KEY = "da.v1";

  function loadState() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "{}");
      return {
        theme: s.theme === "light" ? "light" : "dark",
        lang: s.lang === "en" ? "en" : "ar",
        done: s.done && typeof s.done === "object" ? s.done : {},
        quiz: s.quiz && typeof s.quiz === "object" ? s.quiz : {},
        fav: Array.isArray(s.fav) ? s.fav : [],
        last: s.last && typeof s.last === "object" ? s.last : null
      };
    } catch (e) {
      return { theme: "dark", lang: "ar", done: {}, quiz: {}, fav: [], last: null };
    }
  }
  var store = loadState();
  var listeners = [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* التخزين قد يكون معطلًا */ }
    listeners.forEach(function (fn) { fn(store); });
  }
  function useStore() {
    var pair = useState(store);
    useEffect(function () {
      var fn = function (s) { pair[1](Object.assign({}, s)); };
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (x) { return x !== fn; }); };
    }, []);
    return store;
  }

  var T = {
    ar: {
      home: "الرئيسية", about: "عن الأكاديمية", sections: "الأقسام", courses: "الدورات", tracks: "المسارات",
      tools: "مكتبة الأدوات", ai: "الذكاء الاصطناعي", blog: "المدونة", contact: "تواصل معنا",
      faq: "الأسئلة الشائعة", glossary: "قاموس المصطلحات", search: "بحث فوري",
      searchPlaceholder: "ابحث في الدورات والدروس والأدوات والمقالات…", theme: "تبديل الوضع",
      lang: "English", continue: "أكمل من حيث توقفت", start: "ابدأ الآن", viewAll: "عرض الكل",
      lessons: "دروس", minutes: "دقيقة", done: "مكتمل", notDone: "لم يبدأ",
      favorite: "المفضلة", favorites: "دورات مفضلة", progress: "التقدّم", quiz: "اختبار قصير",
      check: "تحقق", correct: "إجابة صحيحة", wrong: "إجابة غير صحيحة", copy: "نسخ",
      reset: "إعادة تعيين التقدّم", results: "سجل الاختبارات", level: "المستوى",
      outcome: "ما ستخرج به", noResults: "لا نتائج مطابقة", tool: "أداة", article: "مقال",
      course: "دورة", lesson: "درس", term: "مصطلح", openTool: "افتح الأداة",
      next: "التالي", prev: "السابق", back: "رجوع", footprints: "بيانات الموقع",
      footerNote: "محتوى تعليمي مستقل، بلا شهادات معتمدة."
    },
    en: {
      home: "Home", about: "About", sections: "Sections", courses: "Courses", tracks: "Tracks",
      tools: "Tool Library", ai: "AI", blog: "Blog", contact: "Contact", faq: "FAQ",
      glossary: "Glossary", search: "Instant search", searchPlaceholder: "Search courses, lessons, tools, articles…",
      theme: "Toggle theme", lang: "العربية", continue: "Continue where you stopped", start: "Start",
      viewAll: "View all", lessons: "lessons", minutes: "min", done: "Done", notDone: "Not started",
      favorite: "Favorite", favorites: "Favorites", progress: "Progress", quiz: "Quick check",
      check: "Check", correct: "Correct", wrong: "Not quite", copy: "Copy", reset: "Reset progress",
      results: "Quiz log", level: "Level", outcome: "Outcome", noResults: "No matches",
      tool: "Tool", article: "Article", course: "Course", lesson: "Lesson", term: "Term",
      openTool: "Open tool", next: "Next", prev: "Previous", back: "Back",
      footprints: "Site data", footerNote: "Independent learning content, no accredited certificates."
    }
  };
  function t(k) { return (T[store.lang] || T.ar)[k] || k; }

  var index = [];
  D.courses.forEach(function (c) {
    index.push({ kind: "course", title: c.title, desc: c.desc, hash: "#/course/" + c.id, tags: c.level });
    c.lessons.forEach(function (l) {
      index.push({ kind: "lesson", title: l.title, desc: c.title, hash: "#/course/" + c.id + "/" + l.id, tags: l.body.join(" ") });
    });
  });
  D.tools.forEach(function (x) {
    index.push({ kind: "tool", title: x.name, desc: x.desc, hash: "#/tools/" + x.id, tags: x.cat });
  });
  D.articles.forEach(function (a) {
    index.push({ kind: "article", title: a.title, desc: a.excerpt, hash: "#/blog/" + a.id, tags: a.tags.join(" ") });
  });
  D.glossary.forEach(function (g) {
    index.push({ kind: "term", title: g.t, desc: g.d, hash: "#/glossary", tags: g.en });
  });
  D.sections.forEach(function (s) {
    index.push({ kind: "section", title: s.title, desc: s.desc, hash: "#/sections", tags: s.id });
  });

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[\u0622\u0623\u0625]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647");
  }
  function search(q) {
    var term = norm(q).trim();
    if (!term) return [];
    var words = term.split(/\s+/);
    return index.map(function (item) {
      var hay = norm(item.title + " " + item.desc + " " + item.tags);
      var score = 0;
      words.forEach(function (w) {
        if (norm(item.title).indexOf(w) !== -1) score += 3;
        if (hay.indexOf(w) !== -1) score += 1;
      });
      return { item: item, score: score };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 12)
      .map(function (r) { return r.item; });
  }

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function courseById(id) { return findById(D.courses, id); }
  function articleById(id) { return findById(D.articles, id); }
  function toolById(id) { return findById(D.tools, id); }
  function sectionById(id) { return findById(D.sections, id); }
  function doneCount(c) {
    var d = store.done[c.id] || {};
    return c.lessons.filter(function (l) { return d[l.id]; }).length;
  }
  function pct(c) { return Math.round((doneCount(c) / c.lessons.length) * 100); }
  function isFav(id) { return store.fav.indexOf(id) !== -1; }
  function toggleFav(id) {
    var i = store.fav.indexOf(id);
    if (i === -1) store.fav.push(id); else store.fav.splice(i, 1);
    save();
  }
  function markDone(courseId, lessonId, val) {
    store.done[courseId] = store.done[courseId] || {};
    if (val) store.done[courseId][lessonId] = true; else delete store.done[courseId][lessonId];
    store.last = { courseId: courseId, lessonId: lessonId };
    save();
  }
  function totalDone() {
    var n = 0;
    D.courses.forEach(function (c) { n += doneCount(c); });
    return n;
  }

  global.DA = {
    D: D, html: html, useState: useState, useEffect: useEffect, useRef: useRef,
    store: store, save: save, useStore: useStore, t: t, index: index, norm: norm, search: search,
    courseById: courseById, articleById: articleById, toolById: toolById, sectionById: sectionById,
    doneCount: doneCount, pct: pct, isFav: isFav, toggleFav: toggleFav, markDone: markDone,
    totalDone: totalDone, pages: {}
  };
})(window);
