/* ==========================================================================
   الأكاديمية الرقمية — مكتبة الأدوات: النواة
   المساعدات، مُرمِّز QR (مكتوب داخليًا)، ونظام تركيب الأدوات.
   ========================================================================== */
(function (global) {
  "use strict";

  /* ------------------------------ أدوات بناء ------------------------------ */
  function h(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k.indexOf("on") === 0 && typeof v === "function")
          node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }
  function append(node, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(node, k); }); return; }
    node.appendChild(typeof kid === "string" || typeof kid === "number"
      ? document.createTextNode(String(kid)) : kid);
  }
  function field(label, control) {
    return h("label", { class: "fld" }, h("span", { class: "fld-label", text: label }), control);
  }
  function area(value, placeholder, rows) {
    return h("textarea", {
      class: "inp mono", rows: rows || 8, spellcheck: "false",
      placeholder: placeholder || "", text: value || ""
    });
  }
  function input(value, placeholder, type) {
    return h("input", {
      class: "inp" + (type === "text" || !type ? "" : " mono"), type: type || "text",
      value: value === undefined ? "" : value, placeholder: placeholder || "", spellcheck: "false"
    });
  }
  function btn(label, onclick, kind) {
    return h("button", { class: "btn" + (kind ? " btn-" + kind : ""), type: "button", onclick: onclick }, label);
  }
  function row() {
    var kids = [].slice.call(arguments);
    return h.apply(null, ["div", { class: "row" }].concat(kids));
  }
  function out(label) {
    return h("div", { class: "out mono", "aria-live": "polite", text: label || "" });
  }
  function status() { return h("p", { class: "status", role: "status" }); }
  function say(node, ok, msg) {
    if (!node) return;
    node.dataset.kind = ok ? "ok" : "err";
    node.textContent = msg;
  }
  function copyText(text, st) {
    var done = function () { say(st, true, "تم النسخ إلى الحافظة"); };
    var fail = function (err) { say(st, false, "لم يتم النسخ: " + (err && err.message ? err.message : "المتصفح منع الوصول إلى الحافظة")); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done, fail); });
    } else legacyCopy(text, done, fail);
  }
  function legacyCopy(text, done, fail) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      ok ? done() : fail(new Error("الأمر غير مدعوم في هذا المتصفح"));
    } catch (e) { fail(e); }
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function frame(srcdoc, cls, sandbox) {
    return h("iframe", { class: "frame " + (cls || ""), srcdoc: srcdoc, sandbox: sandbox || "allow-scripts" });
  }

  /* ------------------------------- QR encoder ------------------------------ */
  /* بايت واحد، مستويات تصحيح L و M، إصدارات 1-10. رموز حروف UTF-8. */
  var QR_TABLE = {
    L: {
      1: { ec: 7, g: [[1, 19]] }, 2: { ec: 10, g: [[1, 34]] }, 3: { ec: 15, g: [[1, 55]] },
      4: { ec: 20, g: [[1, 80]] }, 5: { ec: 26, g: [[1, 108]] }, 6: { ec: 18, g: [[2, 68]] },
      7: { ec: 20, g: [[2, 78]] }, 8: { ec: 24, g: [[2, 97]] }, 9: { ec: 30, g: [[2, 116]] },
      10: { ec: 18, g: [[2, 68], [2, 69]] }
    },
    M: {
      1: { ec: 10, g: [[1, 16]] }, 2: { ec: 16, g: [[1, 28]] }, 3: { ec: 26, g: [[1, 44]] },
      4: { ec: 18, g: [[2, 32]] }, 5: { ec: 24, g: [[2, 43]] }, 6: { ec: 16, g: [[4, 27]] },
      7: { ec: 18, g: [[4, 31]] }, 8: { ec: 22, g: [[2, 38], [2, 39]] },
      9: { ec: 22, g: [[3, 36], [2, 37]] }, 10: { ec: 26, g: [[4, 43], [1, 44]] }
    }
  };
  var QR_ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
    7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
  };
  function bitLen(x) { var n = 0; while (x !== 0) { n++; x = Math.floor(x / 2); } return n; }
  function bchFormat(data) {
    var d = data << 10;
    while (bitLen(d) - 11 >= 0) d ^= 0x537 << (bitLen(d) - 11);
    return ((data << 10) | d) ^ 0x5412;
  }
  function bchVersion(v) {
    var d = v << 12;
    while (bitLen(d) - 13 >= 0) d ^= 0x1f25 << (bitLen(d) - 13);
    return (v << 12) | d;
  }
  var GF_EXP = new Array(512), GF_LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();
  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
  function rsGenerator(deg) {
    var poly = [1];
    for (var i = 0; i < deg; i++) {
      var next = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
      }
      poly = next;
    }
    return poly;
  }
  function rsRemainder(data, deg) {
    var gen = rsGenerator(deg);
    var res = new Array(deg).fill(0);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res.shift();
      res.push(0);
      for (var j = 0; j < deg; j++) res[j] ^= gfMul(gen[j + 1], factor);
    }
    return res;
  }
  function qrCapacity(v, level) {
    var t = QR_TABLE[level][v], data = 0;
    t.g.forEach(function (grp) { data += grp[0] * grp[1]; });
    return Math.floor((data * 8 - 4 - (v < 10 ? 8 : 16)) / 8);
  }
  function qrBuild(text, level) {
    level = level === "L" ? "L" : "M";
    var bytes = new TextEncoder().encode(text);
    var version = 0;
    for (var v = 1; v <= 10; v++) { if (bytes.length <= qrCapacity(v, level)) { version = v; break; } }
    if (!version) return null;

    var spec = QR_TABLE[level][version];
    var totalData = 0;
    spec.g.forEach(function (grp) { totalData += grp[0] * grp[1]; });

    /* تدفق البتات */
    var bits = [];
    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    push(4, 4);                       // وضع البايت
    push(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(function (b) { push(b, 8); });
    var capBits = totalData * 8;
    for (var k = 0; k < 4 && bits.length < capBits; k++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var codewords = [];
    for (var i = 0; i < bits.length; i += 8) {
      var b = 0;
      for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }
    var pad = [0xec, 0x11], p = 0;
    while (codewords.length < totalData) { codewords.push(pad[p % 2]); p++; }

    /* تقسيم الكتل وحساب التصحيح */
    var blocks = [], off = 0;
    spec.g.forEach(function (grp) {
      for (var c = 0; c < grp[0]; c++) {
        var data = codewords.slice(off, off + grp[1]);
        off += grp[1];
        blocks.push({ data: data, ec: rsRemainder(data, spec.ec) });
      }
    });
    var maxData = Math.max.apply(null, blocks.map(function (b) { return b.data.length; }));
    var inter = [];
    for (var c2 = 0; c2 < maxData; c2++)
      blocks.forEach(function (b) { if (c2 < b.data.length) inter.push(b.data[c2]); });
    for (var e = 0; e < spec.ec; e++)
      blocks.forEach(function (b) { inter.push(b.ec[e]); });

    /* المصفوفة */
    var size = version * 4 + 17;
    var m = [], fn = [];
    for (var r = 0; r < size; r++) { m.push(new Array(size).fill(0)); fn.push(new Array(size).fill(false)); }
    function setFn(r2, c3, dark) { m[r2][c3] = dark ? 1 : 0; fn[r2][c3] = true; }
    function finder(r0, c0) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = r0 + dr, cc = c0 + dc;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          var dark = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
            (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          setFn(rr, cc, dark);
        }
      }
    }
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    for (var t = 8; t < size - 8; t++) {
      setFn(6, t, t % 2 === 0);
      setFn(t, 6, t % 2 === 0);
    }
    var centers = QR_ALIGN[version], last = centers.length - 1;
    centers.forEach(function (cr, ii) {
      centers.forEach(function (cc2, jj) {
        var corner = (ii === 0 && jj === 0) || (ii === 0 && jj === last) || (ii === last && jj === 0);
        if (corner) return;
        for (var dr = -2; dr <= 2; dr++)
          for (var dc = -2; dc <= 2; dc++)
            setFn(cr + dr, cc2 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
      });
    });
    /* مناطق محجوزة للترويسات */
    for (var i2 = 0; i2 < 9; i2++) { if (!fn[8][i2]) { fn[8][i2] = true; m[8][i2] = 0; } }
    for (i2 = 0; i2 < 8; i2++) { if (!fn[i2][8]) { fn[i2][8] = true; m[i2][8] = 0; } }
    for (i2 = 0; i2 < 8; i2++) { fn[8][size - 1 - i2] = true; m[8][size - 1 - i2] = 0; }
    for (i2 = 0; i2 < 7; i2++) { fn[size - 1 - i2][8] = true; m[size - 1 - i2][8] = 0; }
    fn[size - 8][8] = true; m[size - 8][8] = 1;
    if (version >= 7) {
      var vbits = bchVersion(version);
      for (i2 = 0; i2 < 18; i2++) {
        var bit = (vbits >> i2) & 1;
        var a = Math.floor(i2 / 3), bq = i2 % 3;
        setFn(size - 11 + bq, a, bit);
        setFn(a, size - 11 + bq, bit);
      }
    }
    /* توزيع البتات */
    var bitStream = [];
    inter.forEach(function (bw) { for (var i3 = 7; i3 >= 0; i3--) bitStream.push((bw >> i3) & 1); });
    var idx = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var j2 = 0; j2 < 2; j2++) {
          var x = right - j2;
          var upward = ((right + 1) & 2) === 0;
          var y = upward ? size - 1 - vert : vert;
          if (!fn[y][x] && idx < bitStream.length) {
            m[y][x] = bitStream[idx++];
          }
        }
      }
    }
    /* اختيار القناع */
    var best = null;
    for (var mask = 0; mask < 8; mask++) {
      var cand = m.map(function (rowArr) { return rowArr.slice(); });
      applyMask(cand, fn, size, mask);
      var score = penalty(cand, size);
      if (!best || score < best.score) best = { score: score, mask: mask, grid: cand };
    }
    /* معلومات التنسيق */
    var grid = best.grid, maskId = best.mask;
    var ecBits = level === "L" ? 1 : 0;
    var fmt = bchFormat((ecBits << 3) | maskId);
    for (var f = 0; f < 15; f++) {
      var fb = (fmt >> f) & 1;
      /* النسخة العمودية عند العمود 8 */
      if (f < 6) grid[f][8] = fb;
      else if (f < 8) grid[f + 1][8] = fb;
      else grid[size - 15 + f][8] = fb;
      /* النسخة الأفقية عند الصف 8 */
      if (f < 8) grid[8][size - 1 - f] = fb;
      else if (f === 8) grid[8][7] = fb;
      else grid[8][15 - f - 1] = fb;
    }
    grid[size - 8][8] = 1;
    return { size: size, grid: grid, version: version, level: level };
  }
  function applyMask(grid, fn, size, mask) {
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        if (fn[y][x]) continue;
        var inv;
        switch (mask) {
          case 0: inv = (x + y) % 2 === 0; break;
          case 1: inv = y % 2 === 0; break;
          case 2: inv = x % 3 === 0; break;
          case 3: inv = (x + y) % 3 === 0; break;
          case 4: inv = (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0; break;
          case 5: inv = ((x * y) % 2) + ((x * y) % 3) === 0; break;
          case 6: inv = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break;
          default: inv = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
        }
        if (inv) grid[y][x] ^= 1;
      }
    }
  }
  function penalty(grid, size) {
    var score = 0, dark = 0, y, x;
    for (y = 0; y < size; y++) {
      var run = 1;
      for (x = 1; x < size; x++) {
        if (grid[y][x] === grid[y][x - 1]) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; }
        else run = 1;
      }
    }
    for (x = 0; x < size; x++) {
      var run2 = 1;
      for (y = 1; y < size; y++) {
        if (grid[y][x] === grid[y - 1][x]) { run2++; if (run2 === 5) score += 3; else if (run2 > 5) score += 1; }
        else run2 = 1;
      }
    }
    for (y = 0; y < size - 1; y++)
      for (x = 0; x < size - 1; x++) {
        var v = grid[y][x];
        if (v === grid[y][x + 1] && v === grid[y + 1][x] && v === grid[y + 1][x + 1]) score += 3;
      }
    var pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    function match(arr, i, px, py, horizontal) {
      for (var k = 0; k < 11; k++) {
        var val = horizontal ? grid[py][px + k] : grid[py + k][px];
        if (val !== arr[k]) return false;
      }
      return true;
    }
    for (y = 0; y < size; y++)
      for (x = 0; x <= size - 11; x++) {
        if (match(pat1, 0, x, y, true) || match(pat2, 0, x, y, true)) score += 40;
      }
    for (x = 0; x < size; x++)
      for (y = 0; y <= size - 11; y++) {
        if (match(pat1, 0, x, y, false) || match(pat2, 0, x, y, false)) score += 40;
      }
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (grid[y][x]) dark++;
    var total = size * size;
    var percent = Math.abs((dark * 100) / total - 50);
    score += Math.floor(percent / 5) * 10;
    return score;
  }

  /* ------------------------- تركيب الأدوات ------------------------------- */
  var T = {};
  function mount(id, root) {
    var fn = T[id];
    root.innerHTML = "";
    if (!fn) {
      root.appendChild(h("p", { class: "hint", text: "هذه الأداة غير متوفرة." }));
      return null;
    }
    var cleanup = null;
    try { cleanup = fn(root) || null; }
    catch (e) {
      root.appendChild(h("p", { class: "status", "data-kind": "err", text: "تعذّر تشغيل الأداة: " + e.message }));
    }
    return typeof cleanup === "function" ? cleanup : null;
  }

  global.DAToolsCore = {
    h: h, field: field, area: area, input: input, btn: btn, row: row, out: out,
    status: status, say: say, copyText: copyText, esc: esc, frame: frame,
    qrBuild: qrBuild, T: T, mount: mount
  };
})(window);
