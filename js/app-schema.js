/* بيانات منظمة للدورات والمقالات */
(function (global) {
  "use strict";
  var DA = global.DA;
  function build() {
    var parts = (location.hash || "").replace(/^#\/?/, "").split("/").filter(Boolean);
    var site = DA.D.site, node = null;
    if (parts[0] === "course" && parts[1]) {
      var c = DA.courseById(parts[1]);
      if (c) {
        node = {
          "@context": "https://schema.org", "@type": "Course",
          name: c.title, description: c.desc, inLanguage: "ar",
          educationalLevel: c.level,
          timeRequired: "PT" + c.minutes + "M",
          provider: { "@type": "Organization", name: site.name, url: site.url },
          hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
          syllabus: c.lessons.map(function (l) { return l.title; }).join(" · ")
        };
      }
    } else if (parts[0] === "blog" && parts[1]) {
      var a = DA.articleById(parts[1]);
      if (a) {
        node = {
          "@context": "https://schema.org", "@type": "Article",
          headline: a.title, description: a.excerpt, datePublished: a.date,
          articleSection: a.category, inLanguage: "ar",
          author: { "@type": "Person", name: site.author },
          publisher: { "@type": "Organization", name: site.name, url: site.url }
        };
      }
    }
    var old = document.getElementById("ld-schema");
    if (!node) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var el = old;
    if (!el) {
      el = document.createElement("script");
      el.type = "application/ld+json";
      el.id = "ld-schema";
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(node);
  }
  global.addEventListener("hashchange", function () { setTimeout(build, 80); });
  setTimeout(build, 700);
})(window);
