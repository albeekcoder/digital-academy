/* وسوم SEO — الأكاديمية الرقمية */
(function (global) {
  "use strict";
  var DA = global.DA;
  var D = DA.D;

  function metaTag(name, content) {
    var el = document.head.querySelector('meta[name="' + name + '"]');
    if (!el) { el = document.createElement("meta"); el.setAttribute("name", name); document.head.appendChild(el); }
    el.setAttribute("content", content);
  }
  function ogTag(prop, content) {
    var el = document.head.querySelector('meta[property="' + prop + '"]');
    if (!el) { el = document.createElement("meta"); el.setAttribute("property", prop); document.head.appendChild(el); }
    el.setAttribute("content", content);
  }
  function setMeta(title, desc, hash) {
    var full = title + " · " + D.site.name;
    var url = D.site.url + (hash || "");
    document.title = full;
    metaTag("description", desc);
    ogTag("og:title", full);
    ogTag("og:description", desc);
    ogTag("og:url", url);
    ogTag("og:type", "website");
    ogTag("og:site_name", D.site.name);
    ogTag("og:locale", "ar");
    metaTag("twitter:card", "summary");
    metaTag("twitter:title", full);
    metaTag("twitter:description", desc);
    var link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.setAttribute("rel", "canonical"); document.head.appendChild(link); }
    link.setAttribute("href", url);
    var ld = document.getElementById("ld-page");
    if (!ld) { ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "ld-page"; document.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description: desc,
      inLanguage: "ar",
      url: url,
      isPartOf: { "@type": "WebSite", name: D.site.name, url: D.site.url }
    });
  }

  DA.setMeta = setMeta;
})(window);
