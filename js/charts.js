/* ============================================================
   charts.js — lightweight canvas line charts + control helpers
   ============================================================ */
(function () {
  "use strict";

  var COLORS = ["#4da3ff", "#7bd88f", "#ffb454", "#ff6b6b", "#c792ea", "#6be6e6"];

  /**
   * Draw a line chart.
   * opts = {
   *   series: [{ label, points: [[x,y],...], color?, dash?, width? }],
   *   xLabel, yLabel, title?,
   *   yZeroLine (default true), xMarkers: [{x,label}], yMin?, yMax?
   * }
   */
  function lineChart(canvas, opts) {
    var dpr = window.devicePixelRatio || 1;
    var cssW = canvas.clientWidth || 800;
    var cssH = opts.height || 320;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.height = cssH + "px";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var padL = 62, padR = 16, padT = opts.title ? 30 : 16, padB = 42;
    var W = cssW - padL - padR, H = cssH - padT - padB;

    // Data extents
    var xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
    opts.series.forEach(function (s) {
      s.points.forEach(function (p) {
        if (p[0] < xMin) xMin = p[0];
        if (p[0] > xMax) xMax = p[0];
        if (p[1] < yMin) yMin = p[1];
        if (p[1] > yMax) yMax = p[1];
      });
    });
    if (opts.yMin !== undefined) yMin = opts.yMin;
    if (opts.yMax !== undefined) yMax = opts.yMax;
    if (yMin === yMax) { yMin -= 1; yMax += 1; }
    var ySpan = yMax - yMin;
    yMin -= ySpan * 0.08; yMax += ySpan * 0.08;

    function px(x) { return padL + ((x - xMin) / (xMax - xMin)) * W; }
    function py(y) { return padT + H - ((y - yMin) / (yMax - yMin)) * H; }

    // Background
    ctx.fillStyle = "#12182a";
    ctx.fillRect(0, 0, cssW, cssH);

    // Gridlines + axis ticks
    ctx.strokeStyle = "#242f4a";
    ctx.fillStyle = "#8792ab";
    ctx.lineWidth = 1;
    ctx.font = "11px Menlo, Consolas, monospace";

    var yTicks = niceTicks(yMin, yMax, 6);
    yTicks.forEach(function (t) {
      ctx.beginPath();
      ctx.moveTo(padL, py(t));
      ctx.lineTo(padL + W, py(t));
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(fmtTick(t), padL - 8, py(t) + 4);
    });

    var xTicks = niceTicks(xMin, xMax, 8);
    xTicks.forEach(function (t) {
      ctx.beginPath();
      ctx.moveTo(px(t), padT);
      ctx.lineTo(px(t), padT + H);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillText(fmtTick(t), px(t), padT + H + 18);
    });

    // Zero line
    if (opts.yZeroLine !== false && yMin < 0 && yMax > 0) {
      ctx.strokeStyle = "#5a6a8f";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padL, py(0));
      ctx.lineTo(padL + W, py(0));
      ctx.stroke();
    }

    // Vertical markers (e.g. strikes)
    (opts.xMarkers || []).forEach(function (m) {
      ctx.strokeStyle = "#8792ab";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px(m.x), padT);
      ctx.lineTo(px(m.x), padT + H);
      ctx.stroke();
      ctx.setLineDash([]);
      if (m.label) {
        ctx.fillStyle = "#aab6d0";
        ctx.textAlign = "center";
        ctx.fillText(m.label, px(m.x), padT + 12);
      }
    });

    // Series
    opts.series.forEach(function (s, i) {
      ctx.strokeStyle = s.color || COLORS[i % COLORS.length];
      ctx.lineWidth = s.width || 2.2;
      if (s.dash) ctx.setLineDash(s.dash);
      ctx.beginPath();
      var started = false;
      s.points.forEach(function (p) {
        if (!isFinite(p[1])) { started = false; return; }
        var X = px(p[0]), Y = py(p[1]);
        if (!started) { ctx.moveTo(X, Y); started = true; }
        else ctx.lineTo(X, Y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Axis labels
    ctx.fillStyle = "#aab6d0";
    ctx.font = "12px -apple-system, sans-serif";
    if (opts.xLabel) {
      ctx.textAlign = "center";
      ctx.fillText(opts.xLabel, padL + W / 2, cssH - 8);
    }
    if (opts.yLabel) {
      ctx.save();
      ctx.translate(14, padT + H / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.fillText(opts.yLabel, 0, 0);
      ctx.restore();
    }
    if (opts.title) {
      ctx.textAlign = "left";
      ctx.font = "bold 12px -apple-system, sans-serif";
      ctx.fillText(opts.title, padL, 16);
    }

    // Legend
    if (opts.series.length > 1 || opts.forceLegend) {
      var lx = padL + 10, ly = padT + 14;
      ctx.font = "11px -apple-system, sans-serif";
      opts.series.forEach(function (s, i) {
        if (!s.label) return;
        var color = s.color || COLORS[i % COLORS.length];
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, ly - 3);
        ctx.lineTo(lx + 18, ly - 3);
        ctx.stroke();
        ctx.fillStyle = "#dbe3f5";
        ctx.textAlign = "left";
        ctx.fillText(s.label, lx + 24, ly);
        ly += 16;
      });
    }
  }

  function niceTicks(min, max, n) {
    var span = max - min;
    var step = Math.pow(10, Math.floor(Math.log10(span / n)));
    var err = (span / n) / step;
    if (err >= 7.5) step *= 10;
    else if (err >= 3.5) step *= 5;
    else if (err >= 1.5) step *= 2;
    var ticks = [];
    for (var t = Math.ceil(min / step) * step; t <= max + step * 1e-9; t += step) {
      ticks.push(Math.abs(t) < step * 1e-6 ? 0 : t);
    }
    return ticks;
  }

  function fmtTick(v) {
    if (Math.abs(v) >= 1000) return (v / 1000).toFixed(Math.abs(v) >= 10000 ? 0 : 1) + "k";
    if (Math.abs(v) < 0.01 && v !== 0) return v.toExponential(0);
    return +v.toFixed(4) + "";
  }

  /* ---------- Control helpers ---------- */

  // Slider with live value label. Returns {el, get, set}
  function slider(opts) {
    var wrap = document.createElement("div");
    wrap.className = "control";
    var label = document.createElement("label");
    var name = document.createElement("span");
    name.textContent = opts.label;
    var val = document.createElement("span");
    val.className = "val";
    label.appendChild(name);
    label.appendChild(val);
    var input = document.createElement("input");
    input.type = "range";
    input.min = opts.min;
    input.max = opts.max;
    input.step = opts.step;
    input.value = opts.value;
    var fmt = opts.fmt || function (v) { return v; };
    function refresh() { val.textContent = fmt(parseFloat(input.value)); }
    input.addEventListener("input", function () { refresh(); opts.onChange(parseFloat(input.value)); });
    refresh();
    wrap.appendChild(label);
    wrap.appendChild(input);
    return {
      el: wrap,
      get: function () { return parseFloat(input.value); },
      set: function (v) { input.value = v; refresh(); }
    };
  }

  // Segmented control. Returns {el, get}
  function segmented(options, initial, onChange) {
    var wrap = document.createElement("div");
    wrap.className = "seg";
    var current = initial;
    var btns = options.map(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = o.label;
      if (o.value === initial) b.classList.add("on");
      b.addEventListener("click", function () {
        current = o.value;
        btns.forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        onChange(current);
      });
      wrap.appendChild(b);
      return b;
    });
    return { el: wrap, get: function () { return current; } };
  }

  function readout(label) {
    var d = document.createElement("div");
    d.className = "readout";
    d.innerHTML = '<div class="ro-label">' + label + '</div><div class="ro-value">—</div>';
    return {
      el: d,
      set: function (text, signClass) {
        d.querySelector(".ro-value").textContent = text;
        d.classList.remove("pos", "neg");
        if (signClass) d.classList.add(signClass);
      }
    };
  }

  window.Charts = { lineChart: lineChart, slider: slider, segmented: segmented, readout: readout, COLORS: COLORS };
})();
