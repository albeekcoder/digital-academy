/* الأدوات 13-15 — التدرجات، الظلال، استدارة الحواف */
(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var h = C.h, field = C.field, btn = C.btn, row = C.row,
    out = C.out, status = C.status, say = C.say, copyText = C.copyText;
  var T = C.T;

  T["gradient-generator"] = function (root) {
    var c1 = h("input", { type: "color", value: "#2e7bff", class: "color-input" });
    var c2 = h("input", { type: "color", value: "#8b5cf6", class: "color-input" });
    var ang = h("input", { class: "inp", type: "range", min: "0", max: "360", value: "135" });
    var angOut = h("strong", { class: "stat-v", text: "135°" });
    var type = h("select", { class: "inp" },
      h("option", { value: "linear" }, "خطي"), h("option", { value: "radial" }, "دائري"));
    var st = status(), box = h("div", { class: "grad-box" }), css = out("");
    function run() {
      var t = parseInt(ang.value, 10);
      angOut.textContent = t + "°";
      var value = type.value === "linear"
        ? "linear-gradient(" + t + "deg, " + c1.value + ", " + c2.value + ")"
        : "radial-gradient(circle at 50% 50%, " + c1.value + ", " + c2.value + ")";
      box.style.background = value;
      css.textContent = "background: " + value + ";";
      say(st, true, "التدرج محدَّث");
    }
    [c1, c2, ang, type].forEach(function (el) { el.addEventListener("input", run); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" }, field("اللون الأول", c1), field("اللون الثاني", c2),
        field("الزاوية", h("div", { class: "row" }, ang, angOut)), field("النوع", type),
        row(btn("نسخ CSS", function () { copyText(css.textContent, st); })), st,
        h("div", { class: "tool-head" }, "الكود"), css),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعاينة"), box)
    ));
    run();
  };

  T["box-shadow"] = function (root) {
    function mk(min, max, val) {
      return h("input", { class: "inp", type: "range", min: String(min), max: String(max), value: String(val) });
    }
    var x = mk(-40, 40, 0), y = mk(-40, 40, 14), blur = mk(0, 80, 30), spread = mk(-20, 40, 0);
    var color = h("input", { type: "color", value: "#000000", class: "color-input" });
    var alpha = mk(0, 100, 45), inset = h("input", { type: "checkbox" });
    var st = status(), card = h("div", { class: "shadow-card" }, "بطاقة"), css = out("");
    function run() {
      var a = (parseInt(alpha.value, 10) / 100).toFixed(2);
      var c = C.hexToRgb(color.value) || { r: 0, g: 0, b: 0 };
      var value = (inset.checked ? "inset " : "") + x.value + "px " + y.value + "px " +
        blur.value + "px " + spread.value + "px rgba(" + c.r + "," + c.g + "," + c.b + "," + a + ")";
      card.style.boxShadow = value;
      css.textContent = "box-shadow: " + value + ";";
      say(st, true, "الظل محدَّث");
    }
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" },
        field("الإزاحة الأفقية", x), field("الإزاحة الرأسية", y),
        field("التمويه", blur), field("الانتشار", spread),
        field("الشفافية", alpha), field("اللون", color),
        h("label", { class: "chk" }, inset, " ظل داخلي"),
        row(btn("نسخ CSS", function () { copyText(css.textContent, st); })), st,
        h("div", { class: "tool-head" }, "الكود"), css),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعاينة"), card)
    ));
    [x, y, blur, spread, alpha, color, inset].forEach(function (el) { el.addEventListener("input", run); });
    run();
  };

  T["border-radius"] = function (root) {
    function mk(val) {
      return h("input", { class: "inp", type: "range", min: "0", max: "100", value: String(val) });
    }
    var tl = mk(24), tr = mk(24), br = mk(24), bl = mk(24);
    var link = h("input", { type: "checkbox", checked: true });
    var st = status(), box = h("div", { class: "radius-box" }), css = out("");
    function apply() {
      if (link.checked) { tl.value = tr.value = br.value = bl.value; }
      var v = tl.value + "px " + tr.value + "px " + br.value + "px " + bl.value + "px";
      box.style.borderRadius = v;
      css.textContent = "border-radius: " + v + ";";
      say(st, true, "الاستدارة محدَّثة");
    }
    [tl, tr, br, bl, link].forEach(function (el) { el.addEventListener("input", apply); });
    root.appendChild(h("div", { class: "tool-grid" },
      h("div", { class: "tool-col" },
        field("أعلى يمين", tr), field("أعلى يسار", tl),
        field("أسفل يمين", br), field("أسفل يسار", bl),
        h("label", { class: "chk" }, link, " توحيد الزوايا"),
        row(btn("نسخ CSS", function () { copyText(css.textContent, st); })), st,
        h("div", { class: "tool-head" }, "الكود"), css),
      h("div", { class: "tool-col" }, h("div", { class: "tool-head" }, "المعاينة"), box)
    ));
    apply();
  };
})(window);
