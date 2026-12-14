(function (global) {
  "use strict";
  var C = global.DAToolsCore;
  if (!C) return;
  var TICK = String.fromCharCode(96);
  var FENCE = TICK + TICK + TICK;
  function mdToHtml(src) {
    var lines = String(src).replace(/\r\n/g, "\n").split("\n");
    var result = [], inCode = false, code = [];
    lines.forEach(function (line) {
      if (line.indexOf(FENCE) === 0) {
        if (inCode) { result.push(code.join("\n")); code = []; inCode = false; }
        else inCode = true;
        return;
      }
      if (inCode) { code.push(line); return; }
      result.push(line);
    });
    return result.join("\n");
  }
  C.mdToHtml = mdToHtml;
})(window);
