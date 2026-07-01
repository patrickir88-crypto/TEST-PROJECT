/* ============================================================
   widgets.js — interactive learning widgets
   Each widget is a function (container, cfg) that builds DOM,
   wires controls and draws charts with Charts + BS.
   ============================================================ */
(function () {
  "use strict";

  var REDRAWERS = [];
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      REDRAWERS.forEach(function (fn) { fn(); });
    }, 150);
  });

  function frame(container, title, sub) {
    var w = document.createElement("div");
    w.className = "widget";
    w.innerHTML = '<div class="widget-title">' + title + '</div>' +
      (sub ? '<div class="widget-sub">' + sub + '</div>' : "");
    container.appendChild(w);
    return w;
  }

  function canvasEl(parent) {
    var c = document.createElement("canvas");
    c.className = "chart";
    parent.appendChild(c);
    return c;
  }

  function controlsRow(parent) {
    var d = document.createElement("div");
    d.className = "controls";
    parent.appendChild(d);
    return d;
  }

  function readoutsRow(parent) {
    var d = document.createElement("div");
    d.className = "readouts";
    parent.appendChild(d);
    return d;
  }

  function note(parent, html) {
    var p = document.createElement("p");
    p.className = "widget-note";
    p.innerHTML = html;
    parent.appendChild(p);
  }

  function money(v) { return (v < 0 ? "-$" : "$") + Math.abs(v).toFixed(2); }
  function pct(v) { return (v * 100).toFixed(0) + "%"; }

  /* ============================================================
     1. Payoff builder — call/put, long/short, strike, premium
     ============================================================ */
  function payoffBuilder(container) {
    var w = frame(container, "Payoff builder",
      "Build a single option position and see its payoff and P&L at expiry. Drag the sliders and flip the toggles.");
    var ctr = controlsRow(w);

    var state = { type: "call", side: "long", K: 100, prem: 5 };

    var segType = Charts.segmented(
      [{ label: "Call", value: "call" }, { label: "Put", value: "put" }],
      "call", function (v) { state.type = v; draw(); });
    var segSide = Charts.segmented(
      [{ label: "Long (buy)", value: "long" }, { label: "Short (sell)", value: "short" }],
      "long", function (v) { state.side = v; draw(); });

    var segWrap = document.createElement("div");
    segWrap.className = "control";
    segWrap.style.display = "flex";
    segWrap.style.gap = "10px";
    segWrap.style.alignItems = "center";
    segWrap.appendChild(segType.el);
    segWrap.appendChild(segSide.el);
    ctr.appendChild(segWrap);

    var sK = Charts.slider({ label: "Strike K", min: 70, max: 130, step: 1, value: 100, fmt: money, onChange: function (v) { state.K = v; draw(); } });
    var sP = Charts.slider({ label: "Premium paid/received", min: 0, max: 20, step: 0.5, value: 5, fmt: money, onChange: function (v) { state.prem = v; draw(); } });
    ctr.appendChild(sK.el);
    ctr.appendChild(sP.el);

    var cv = canvasEl(w);
    var ro = readoutsRow(w);
    var roBE = Charts.readout("Breakeven spot");
    var roMaxL = Charts.readout("Max loss");
    var roMaxG = Charts.readout("Max gain");
    ro.appendChild(roBE.el); ro.appendChild(roMaxL.el); ro.appendChild(roMaxG.el);

    note(w, "Notice the asymmetry: a <em>long option</em> risks only the premium, while a <em>short option</em> collects the premium up-front but faces large (for a short call, unlimited) losses. Short-option positions are exactly where a clearing house's margin models have to work hardest.");

    function draw() {
      var payoffPts = [], pnlPts = [];
      for (var S = 50; S <= 150; S += 0.5) {
        var sgn = state.side === "long" ? 1 : -1;
        payoffPts.push([S, sgn * BS.intrinsic(state.type, S, state.K)]);
        pnlPts.push([S, BS.payoff(state.type, state.side, S, state.K, state.prem)]);
      }
      Charts.lineChart(cv, {
        series: [
          { label: "Payoff at expiry (before premium)", points: payoffPts, dash: [5, 5], color: "#8792ab" },
          { label: "P&L incl. premium", points: pnlPts, color: state.side === "long" ? "#7bd88f" : "#ff6b6b" }
        ],
        xLabel: "Spot price at expiry", yLabel: "P&L per contract",
        xMarkers: [{ x: state.K, label: "K" }]
      });

      var be = state.type === "call" ? state.K + state.prem : state.K - state.prem;
      roBE.set(money(be));
      if (state.side === "long") {
        roMaxL.set(money(-state.prem), "neg");
        roMaxG.set(state.type === "call" ? "Unlimited" : money(state.K - state.prem), "pos");
      } else {
        roMaxL.set(state.type === "call" ? "Unlimited" : money(-(state.K - state.prem)), "neg");
        roMaxG.set(money(state.prem), "pos");
      }
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     2. Value decomposition — intrinsic vs time value
     ============================================================ */
  function valueDecomposition(container) {
    var w = frame(container, "Intrinsic value vs time value",
      "The market value of a call (K = $100) across spot, split into intrinsic and time value. Shrink time to expiry and watch the curve collapse onto the hockey stick.");
    var ctr = controlsRow(w);
    var state = { T: 0.5, vol: 0.25 };
    ctr.appendChild(Charts.slider({ label: "Time to expiry (years)", min: 0.02, max: 2, step: 0.02, value: 0.5, fmt: function (v) { return v.toFixed(2) + "y"; }, onChange: function (v) { state.T = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Implied volatility", min: 0.05, max: 0.6, step: 0.01, value: 0.25, fmt: pct, onChange: function (v) { state.vol = v; draw(); } }).el);
    var cv = canvasEl(w);
    note(w, "Time value peaks <em>at the money</em> — that is where the option's outcome is most uncertain, and where gamma and vega are largest. Deep ITM and deep OTM options behave almost like the underlying or like nothing at all.");

    function draw() {
      var val = [], intr = [];
      for (var S = 60; S <= 140; S += 0.5) {
        val.push([S, BS.price("call", S, 100, state.T, state.vol, 0.03).value]);
        intr.push([S, BS.intrinsic("call", S, 100)]);
      }
      Charts.lineChart(cv, {
        series: [
          { label: "Option value today", points: val, color: "#4da3ff" },
          { label: "Intrinsic value (expiry payoff)", points: intr, color: "#8792ab", dash: [5, 5] }
        ],
        xLabel: "Spot price", yLabel: "Call value",
        xMarkers: [{ x: 100, label: "K" }]
      });
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     3. Black-Scholes pricer with live greeks
     ============================================================ */
  function bsPricer(container) {
    var w = frame(container, "Live option pricer (Black–Scholes)",
      "Move each input and watch the fair value and every Greek respond. This is the pricing engine behind every chart in this course.");
    var ctr = controlsRow(w);
    var state = { type: "call", S: 100, K: 100, T: 0.25, vol: 0.25, r: 0.03 };

    var segWrap = document.createElement("div");
    segWrap.className = "control";
    segWrap.appendChild(Charts.segmented(
      [{ label: "Call", value: "call" }, { label: "Put", value: "put" }],
      "call", function (v) { state.type = v; draw(); }).el);
    ctr.appendChild(segWrap);

    ctr.appendChild(Charts.slider({ label: "Spot S", min: 60, max: 140, step: 0.5, value: 100, fmt: money, onChange: function (v) { state.S = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Strike K", min: 60, max: 140, step: 1, value: 100, fmt: money, onChange: function (v) { state.K = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Time to expiry", min: 0.02, max: 2, step: 0.02, value: 0.25, fmt: function (v) { return v.toFixed(2) + "y"; }, onChange: function (v) { state.T = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Implied vol σ", min: 0.05, max: 0.8, step: 0.01, value: 0.25, fmt: pct, onChange: function (v) { state.vol = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Rate r", min: 0, max: 0.08, step: 0.0025, value: 0.03, fmt: function (v) { return (v * 100).toFixed(2) + "%"; }, onChange: function (v) { state.r = v; draw(); } }).el);

    var ro = readoutsRow(w);
    var roV = Charts.readout("Fair value");
    var roI = Charts.readout("Intrinsic");
    var roTv = Charts.readout("Time value");
    var roD = Charts.readout("Delta");
    var roG = Charts.readout("Gamma");
    var roVe = Charts.readout("Vega (per 1% vol)");
    var roTh = Charts.readout("Theta (per day)");
    var roRh = Charts.readout("Rho (per 1% rate)");
    [roV, roI, roTv, roD, roG, roVe, roTh, roRh].forEach(function (r) { ro.appendChild(r.el); });

    note(w, "Try this: set spot = strike and shrink time to expiry. Watch <em>gamma explode</em> and theta become sharply negative — the exact conditions of an expiry-day pin, a scenario every clearing house risk team monitors.");

    function draw() {
      var g = BS.price(state.type, state.S, state.K, state.T, state.vol, state.r);
      var intr = BS.intrinsic(state.type, state.S, state.K);
      roV.set(money(g.value));
      roI.set(money(intr));
      roTv.set(money(g.value - intr));
      roD.set(g.delta.toFixed(3), g.delta >= 0 ? "pos" : "neg");
      roG.set(g.gamma.toFixed(4));
      roVe.set(money(g.vega), "pos");
      roTh.set(money(g.theta), g.theta >= 0 ? "pos" : "neg");
      roRh.set(money(g.rho), g.rho >= 0 ? "pos" : "neg");
    }
    draw();
  }

  /* ============================================================
     4. Delta & gamma explorer
     ============================================================ */
  function deltaGammaExplorer(container) {
    var w = frame(container, "Delta and gamma across spot",
      "Call option, K = $100. Delta is the slope of value vs spot; gamma is how fast that slope changes. Shorten the maturity and watch gamma concentrate at the strike.");
    var ctr = controlsRow(w);
    var state = { T: 0.25, vol: 0.25 };
    ctr.appendChild(Charts.slider({ label: "Time to expiry", min: 0.01, max: 1, step: 0.01, value: 0.25, fmt: function (v) { return (v * 365).toFixed(0) + "d"; }, onChange: function (v) { state.T = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Implied vol σ", min: 0.08, max: 0.6, step: 0.01, value: 0.25, fmt: pct, onChange: function (v) { state.vol = v; draw(); } }).el);
    var cvD = canvasEl(w);
    var spacer = document.createElement("div"); spacer.style.height = "14px"; w.appendChild(spacer);
    var cvG = canvasEl(w);
    note(w, "Gamma is the <em>risk of your risk</em>: with high gamma, the delta you hedged five minutes ago is already wrong. Short-dated at-the-money options are the gamma hot zone.");

    function draw() {
      var dPts = [], gPts = [];
      for (var S = 60; S <= 140; S += 0.5) {
        var g = BS.price("call", S, 100, state.T, state.vol, 0.03);
        dPts.push([S, g.delta]);
        gPts.push([S, g.gamma]);
      }
      Charts.lineChart(cvD, {
        series: [{ label: "Delta", points: dPts, color: "#4da3ff" }],
        xLabel: "Spot price", yLabel: "Delta", height: 240,
        xMarkers: [{ x: 100, label: "K" }], yMin: 0, yMax: 1, forceLegend: true
      });
      Charts.lineChart(cvG, {
        series: [{ label: "Gamma", points: gPts, color: "#ffb454" }],
        xLabel: "Spot price", yLabel: "Gamma", height: 240,
        xMarkers: [{ x: 100, label: "K" }], forceLegend: true
      });
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     5. Gamma P&L of a delta-hedged position
     ============================================================ */
  function gammaPnl(container) {
    var w = frame(container, "Why delta hedging is not enough",
      "P&L of a delta-hedged option position (ATM, K = $100) when spot jumps instantly. The hedge removes the straight line — the curvature (gamma) remains.");
    var ctr = controlsRow(w);
    var state = { side: "long", T: 0.1, vol: 0.25 };
    var segWrap = document.createElement("div");
    segWrap.className = "control";
    segWrap.appendChild(Charts.segmented(
      [{ label: "Long option (long gamma)", value: "long" }, { label: "Short option (short gamma)", value: "short" }],
      "long", function (v) { state.side = v; draw(); }).el);
    ctr.appendChild(segWrap);
    ctr.appendChild(Charts.slider({ label: "Time to expiry", min: 0.02, max: 0.5, step: 0.01, value: 0.1, fmt: function (v) { return (v * 365).toFixed(0) + "d"; }, onChange: function (v) { state.T = v; draw(); } }).el);
    var cv = canvasEl(w);
    note(w, "A delta-hedged <em>short</em> option loses money whichever way spot jumps — and loses more the bigger the jump. This is why margin models scan large spot moves in <em>both</em> directions, and why short-gamma portfolios drive default-loss tails.");

    function draw() {
      var S0 = 100;
      var g0 = BS.price("call", S0, 100, state.T, state.vol, 0.03);
      var sgn = state.side === "long" ? 1 : -1;
      var pts = [];
      for (var S = 80; S <= 120; S += 0.25) {
        var g1 = BS.price("call", S, 100, state.T, state.vol, 0.03);
        var optPnl = (g1.value - g0.value) * sgn;
        var hedgePnl = -sgn * g0.delta * (S - S0);
        pts.push([S, optPnl + hedgePnl]);
      }
      Charts.lineChart(cv, {
        series: [{ label: "Delta-hedged P&L on instant spot move", points: pts, color: state.side === "long" ? "#7bd88f" : "#ff6b6b" }],
        xLabel: "Spot after the jump", yLabel: "P&L",
        xMarkers: [{ x: 100, label: "start" }], forceLegend: true
      });
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     6. Theta decay
     ============================================================ */
  function thetaDecay(container) {
    var w = frame(container, "Time decay (theta)",
      "Value of a call over its final 180 days with spot frozen at $100. Compare an ATM strike with ITM and OTM strikes.");
    var ctr = controlsRow(w);
    var state = { vol: 0.25 };
    ctr.appendChild(Charts.slider({ label: "Implied vol σ", min: 0.1, max: 0.5, step: 0.01, value: 0.25, fmt: pct, onChange: function (v) { state.vol = v; draw(); } }).el);
    var cv = canvasEl(w);
    note(w, "ATM time value does not bleed away evenly: decay <em>accelerates</em> into expiry (theta ∝ 1/√T for ATM). Sellers of options earn theta — but they are being paid to carry gamma and vega risk, not receiving free money.");

    function draw() {
      var strikes = [{ K: 90, label: "ITM call (K=90)" }, { K: 100, label: "ATM call (K=100)" }, { K: 110, label: "OTM call (K=110)" }];
      var series = strikes.map(function (s, i) {
        var pts = [];
        for (var d = 180; d >= 0; d -= 1) {
          pts.push([180 - d, BS.price("call", 100, s.K, Math.max(d, 0.0001) / 365, state.vol, 0.03).value]);
        }
        return { label: s.label, points: pts, color: Charts.COLORS[i] };
      });
      Charts.lineChart(cv, {
        series: series,
        xLabel: "Calendar days elapsed (expiry at 180)", yLabel: "Option value", yMin: 0
      });
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     7. Vega explorer
     ============================================================ */
  function vegaExplorer(container) {
    var w = frame(container, "Vega across spot and maturity",
      "Vega of a call (K = $100) per 1 vol point. Longer-dated options carry far more vega; vega always peaks near the money.");
    var cv = canvasEl(w);
    note(w, "Vol is itself volatile: in stress events implied vol can double in days. A portfolio that looks flat in delta can still be massively exposed through vega — which is why margin scenarios shock volatility as well as price.");

    function draw() {
      var mats = [{ T: 1 / 12, label: "1 month" }, { T: 0.25, label: "3 months" }, { T: 1, label: "1 year" }];
      var series = mats.map(function (m, i) {
        var pts = [];
        for (var S = 60; S <= 140; S += 0.5) {
          pts.push([S, BS.price("call", S, 100, m.T, 0.25, 0.03).vega]);
        }
        return { label: m.label, points: pts, color: Charts.COLORS[i] };
      });
      Charts.lineChart(cv, {
        series: series,
        xLabel: "Spot price", yLabel: "Vega ($ per 1% vol)",
        xMarkers: [{ x: 100, label: "K" }], yMin: 0
      });
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     8. Portfolio builder — aggregate greeks + P&L profile
     ============================================================ */
  var PORT_LEGS = [
    { name: "Call K=95, 3m", type: "call", K: 95, T: 0.25 },
    { name: "Call K=100, 3m", type: "call", K: 100, T: 0.25 },
    { name: "Call K=110, 3m", type: "call", K: 110, T: 0.25 },
    { name: "Put K=100, 3m", type: "put", K: 100, T: 0.25 },
    { name: "Put K=90, 3m", type: "put", K: 90, T: 0.25 },
    { name: "Underlying (futures)", type: "fut", K: 0, T: 0 }
  ];

  function legGreeks(leg, S, vol, r) {
    if (leg.type === "fut") {
      return { value: S, delta: 1, gamma: 0, vega: 0, theta: 0 };
    }
    return BS.price(leg.type, S, leg.K, leg.T, vol, r);
  }

  function portfolioBuilder(container) {
    var w = frame(container, "Options portfolio builder",
      "Enter position sizes (positive = long, negative = short; each unit = 1 contract on 1 share-equivalent). The engine aggregates Greeks and plots the mark-to-market P&L if spot moves right now. Spot = $100, vol = 25%.");

    var S0 = 100, vol = 0.25, r = 0.03;
    var qty = [0, 10, 0, 0, -10, 0];

    var tbl = document.createElement("table");
    tbl.className = "port-legs";
    tbl.innerHTML = "<thead><tr><th>Instrument</th><th>Qty</th><th class='num'>Price</th><th class='num'>Delta</th><th class='num'>Gamma</th><th class='num'>Vega</th><th class='num'>Theta/day</th></tr></thead>";
    var tb = document.createElement("tbody");
    tbl.appendChild(tb);
    w.appendChild(tbl);

    PORT_LEGS.forEach(function (leg, i) {
      var tr = document.createElement("tr");
      var g = legGreeks(leg, S0, vol, r);
      tr.innerHTML = "<td>" + leg.name + "</td>" +
        "<td><input type='number' step='1' value='" + qty[i] + "'></td>" +
        "<td class='num'>" + g.value.toFixed(2) + "</td>" +
        "<td class='num'>" + g.delta.toFixed(3) + "</td>" +
        "<td class='num'>" + g.gamma.toFixed(4) + "</td>" +
        "<td class='num'>" + g.vega.toFixed(3) + "</td>" +
        "<td class='num'>" + g.theta.toFixed(3) + "</td>";
      tr.querySelector("input").addEventListener("input", function (e) {
        qty[i] = parseFloat(e.target.value) || 0;
        draw();
      });
      tb.appendChild(tr);
    });

    var ro = readoutsRow(w);
    var roD = Charts.readout("Net delta");
    var roG = Charts.readout("Net gamma");
    var roV = Charts.readout("Net vega");
    var roT = Charts.readout("Net theta/day");
    var roW = Charts.readout("Worst P&L (±20% spot)");
    [roD, roG, roV, roT, roW].forEach(function (x) { ro.appendChild(x.el); });

    var cv = canvasEl(w);
    note(w, "Try the presets from the lesson: a <em>collar</em> (+10 put K=90, −10 call K=110, +10 futures), a <em>short straddle</em> (−10 call K=100, −10 put K=100), or delta-hedge whatever you have built by adjusting the futures line until net delta ≈ 0. Then look at what gamma and vega remain.");

    function draw() {
      var net = { delta: 0, gamma: 0, vega: 0, theta: 0 };
      PORT_LEGS.forEach(function (leg, i) {
        var g = legGreeks(leg, S0, vol, r);
        net.delta += qty[i] * g.delta;
        net.gamma += qty[i] * g.gamma;
        net.vega += qty[i] * g.vega;
        net.theta += qty[i] * g.theta;
      });
      roD.set(net.delta.toFixed(2), net.delta >= 0 ? "pos" : "neg");
      roG.set(net.gamma.toFixed(3), net.gamma >= 0 ? "pos" : "neg");
      roV.set(net.vega.toFixed(2), net.vega >= 0 ? "pos" : "neg");
      roT.set(net.theta.toFixed(2), net.theta >= 0 ? "pos" : "neg");

      var base = 0;
      PORT_LEGS.forEach(function (leg, i) { base += qty[i] * legGreeks(leg, S0, vol, r).value; });

      var pts = [], worst = 0;
      for (var S = 80; S <= 120; S += 0.25) {
        var v = 0;
        PORT_LEGS.forEach(function (leg, i) { v += qty[i] * legGreeks(leg, S, vol, r).value; });
        var pnl = v - base;
        if (pnl < worst) worst = pnl;
        pts.push([S, pnl]);
      }
      roW.set(money(worst), worst < 0 ? "neg" : "pos");

      Charts.lineChart(cv, {
        series: [{ label: "Portfolio P&L on instant spot move", points: pts, color: "#4da3ff" }],
        xLabel: "Spot price", yLabel: "P&L ($)",
        xMarkers: [{ x: 100, label: "now" }], forceLegend: true
      });
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     9. Scenario grid — spot × vol P&L heatmap
     ============================================================ */
  var SCEN_PORTFOLIOS = {
    shortStraddle: {
      label: "Short straddle (−100 calls, −100 puts, K=100)",
      legs: [{ type: "call", K: 100, T: 0.25, q: -100 }, { type: "put", K: 100, T: 0.25, q: -100 }]
    },
    longStraddle: {
      label: "Long straddle (+100 calls, +100 puts, K=100)",
      legs: [{ type: "call", K: 100, T: 0.25, q: 100 }, { type: "put", K: 100, T: 0.25, q: 100 }]
    },
    riskReversal: {
      label: "Risk reversal (+100 calls K=110, −100 puts K=90)",
      legs: [{ type: "call", K: 110, T: 0.25, q: 100 }, { type: "put", K: 90, T: 0.25, q: -100 }]
    },
    shortPut: {
      label: "Short OTM puts (−200 puts K=90)",
      legs: [{ type: "put", K: 90, T: 0.25, q: -200 }]
    }
  };

  function scenarioGrid(container) {
    var w = frame(container, "Scenario P&L grid: spot shock × vol shock",
      "Full-revaluation P&L (not a Greek approximation) of a portfolio under joint spot and volatility shocks. Spot = $100, base vol = 25%, 3-month options. Red = loss.");
    var ctr = controlsRow(w);
    var state = { port: "shortStraddle" };
    var segWrap = document.createElement("div");
    segWrap.className = "control";
    segWrap.style.minWidth = "100%";
    segWrap.appendChild(Charts.segmented(
      Object.keys(SCEN_PORTFOLIOS).map(function (k) { return { label: SCEN_PORTFOLIOS[k].label.split(" (")[0], value: k }; }),
      "shortStraddle", function (v) { state.port = v; draw(); }).el);
    ctr.appendChild(segWrap);

    var holder = document.createElement("div");
    holder.style.overflowX = "auto";
    w.appendChild(holder);
    var sub = document.createElement("div");
    sub.className = "widget-sub";
    w.appendChild(sub);
    note(w, "This is exactly how scenario-based margin engines think: revalue the whole portfolio on a grid of joint shocks and find the worst cell. Note how the <em>short straddle</em> loses in three directions at once — spot down, spot up, and vol up — while the long straddle's worst case is merely its premium bleeding away.");

    function value(portKey, S, vol) {
      var v = 0;
      SCEN_PORTFOLIOS[portKey].legs.forEach(function (l) {
        v += l.q * BS.price(l.type, S, l.K, l.T, vol, 0.03).value;
      });
      return v;
    }

    function draw() {
      var spotShocks = [-0.15, -0.10, -0.05, 0, 0.05, 0.10, 0.15];
      var volShocks = [0.10, 0.05, 0, -0.05, -0.10]; // absolute vol points, listed top-down
      var base = value(state.port, 100, 0.25);
      var cells = [], maxAbs = 1e-9;
      volShocks.forEach(function (dv) {
        var row = [];
        spotShocks.forEach(function (ds) {
          var pnl = value(state.port, 100 * (1 + ds), Math.max(0.25 + dv, 0.02)) - base;
          if (Math.abs(pnl) > maxAbs) maxAbs = Math.abs(pnl);
          row.push(pnl);
        });
        cells.push(row);
      });

      var html = "<table class='heatmap'><tr><th>vol \\ spot</th>";
      spotShocks.forEach(function (ds) { html += "<th>" + (ds > 0 ? "+" : "") + (ds * 100).toFixed(0) + "%</th>"; });
      html += "</tr>";
      var worst = 0, worstAt = "";
      cells.forEach(function (row, i) {
        var dv = volShocks[i];
        html += "<tr><th>" + (dv > 0 ? "+" : "") + (dv * 100).toFixed(0) + " pts</th>";
        row.forEach(function (pnl, j) {
          var frac = Math.min(Math.abs(pnl) / maxAbs, 1);
          var bg = pnl < 0
            ? "rgba(255,80,80," + (0.12 + 0.55 * frac).toFixed(2) + ")"
            : "rgba(90,200,120," + (0.10 + 0.45 * frac).toFixed(2) + ")";
          html += "<td style='background:" + bg + "'>" + (pnl >= 0 ? "" : "−") + "$" + Math.abs(pnl).toFixed(0) + "</td>";
          if (pnl < worst) {
            worst = pnl;
            worstAt = (spotShocks[j] * 100).toFixed(0) + "% spot / " + (dv > 0 ? "+" : "") + (dv * 100).toFixed(0) + " vol pts";
          }
        });
        html += "</tr>";
      });
      html += "</table>";
      holder.innerHTML = html;
      sub.innerHTML = worst < 0
        ? "Worst cell: <strong style='color:#ff6b6b'>−$" + Math.abs(worst).toFixed(0) + "</strong> at " + worstAt + ". A scenario-based margin model would size initial margin from a grid like this."
        : "No losing cell on this grid.";
    }
    draw();
  }

  /* ============================================================
     10. Volatility smile explorer
     ============================================================ */
  function volSmile(container) {
    var w = frame(container, "Volatility smile and skew",
      "Implied volatility by strike for 3-month equity-index-style options (spot = $100). Adjust the skew and curvature, and see what the smile does to the price of a crash-protection put.");
    var ctr = controlsRow(w);
    var state = { skew: -0.15, curve: 0.3, atm: 0.22 };
    ctr.appendChild(Charts.slider({ label: "ATM vol", min: 0.1, max: 0.45, step: 0.01, value: 0.22, fmt: pct, onChange: function (v) { state.atm = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Skew (put-side tilt)", min: -0.4, max: 0.1, step: 0.01, value: -0.15, fmt: function (v) { return v.toFixed(2); }, onChange: function (v) { state.skew = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Smile curvature", min: 0, max: 1, step: 0.02, value: 0.3, fmt: function (v) { return v.toFixed(2); }, onChange: function (v) { state.curve = v; draw(); } }).el);
    var cv = canvasEl(w);
    var ro = readoutsRow(w);
    var roAtm = Charts.readout("ATM (K=100) IV");
    var roPut = Charts.readout("90-strike put IV");
    var roPx = Charts.readout("90-put price (smile)");
    var roPxF = Charts.readout("90-put price (flat ATM vol)");
    [roAtm, roPut, roPx, roPxF].forEach(function (x) { ro.appendChild(x.el); });
    note(w, "Equity index smiles slope up to the downside: the market charges more vol for crash protection. A margin or valuation model that ignores skew will <em>systematically underprice exactly the options that matter in a default</em> — deep OTM puts.");

    function iv(K) {
      var m = Math.log(K / 100); // log-moneyness
      return Math.max(state.atm + state.skew * m + state.curve * m * m, 0.03);
    }

    function draw() {
      var pts = [];
      for (var K = 70; K <= 130; K += 1) pts.push([K, iv(K) * 100]);
      Charts.lineChart(cv, {
        series: [{ label: "Implied vol by strike", points: pts, color: "#c792ea" }],
        xLabel: "Strike", yLabel: "Implied vol (%)",
        xMarkers: [{ x: 100, label: "ATM" }, { x: 90, label: "90P" }],
        forceLegend: true, yMin: 0
      });
      roAtm.set((iv(100) * 100).toFixed(1) + "%");
      roPut.set((iv(90) * 100).toFixed(1) + "%");
      roPx.set(money(BS.price("put", 100, 90, 0.25, iv(90), 0.03).value));
      roPxF.set(money(BS.price("put", 100, 90, 0.25, state.atm, 0.03).value));
    }
    draw();
    REDRAWERS.push(draw);
  }

  /* ============================================================
     11. SPAN-style margin scanner
     ============================================================ */
  var MARGIN_PORTFOLIOS = {
    shortCall: { label: "Short 100 calls K=105", legs: [{ type: "call", K: 105, T: 0.25, q: -100 }] },
    shortStrangle: { label: "Short strangle (−100 c K=110, −100 p K=90)", legs: [{ type: "call", K: 110, T: 0.25, q: -100 }, { type: "put", K: 90, T: 0.25, q: -100 }] },
    bullSpread: { label: "Bull call spread (+100 c K=100, −100 c K=110)", legs: [{ type: "call", K: 100, T: 0.25, q: 100 }, { type: "call", K: 110, T: 0.25, q: -100 }] },
    protectedPut: { label: "Long 100 futures + long 100 puts K=95", legs: [{ type: "fut", q: 100 }, { type: "put", K: 95, T: 0.25, q: 100 }] }
  };

  function marginScanner(container) {
    var w = frame(container, "SPAN-style risk array scanner",
      "A simplified SPAN-style scan: revalue the portfolio over paired spot shocks (fractions of the price scan range) and vol shocks (up/down), plus two extreme moves charged at 35%. Initial margin = worst scenario loss. Spot = $100, vol = 25%.");
    var ctr = controlsRow(w);
    var state = { port: "shortStrangle", range: 0.08, volRange: 0.06 };
    var segWrap = document.createElement("div");
    segWrap.className = "control";
    segWrap.style.minWidth = "100%";
    segWrap.appendChild(Charts.segmented(
      Object.keys(MARGIN_PORTFOLIOS).map(function (k) { return { label: MARGIN_PORTFOLIOS[k].label.split(" (")[0], value: k }; }),
      "shortStrangle", function (v) { state.port = v; draw(); }).el);
    ctr.appendChild(segWrap);
    ctr.appendChild(Charts.slider({ label: "Price scan range", min: 0.03, max: 0.2, step: 0.005, value: 0.08, fmt: function (v) { return "±" + (v * 100).toFixed(1) + "%"; }, onChange: function (v) { state.range = v; draw(); } }).el);
    ctr.appendChild(Charts.slider({ label: "Vol scan range", min: 0.02, max: 0.15, step: 0.005, value: 0.06, fmt: function (v) { return "±" + (v * 100).toFixed(1) + " pts"; }, onChange: function (v) { state.volRange = v; draw(); } }).el);

    var holder = document.createElement("div");
    holder.style.overflowX = "auto";
    w.appendChild(holder);
    var ro = readoutsRow(w);
    var roIM = Charts.readout("Initial margin (worst loss)");
    var roScen = Charts.readout("Binding scenario");
    ro.appendChild(roIM.el); ro.appendChild(roScen.el);
    note(w, "Play with the scan ranges — this is the CRO's key calibration decision. Too narrow and margin fails to cover real moves (mutualised losses); too wide and margin is punitive and procyclical when you inevitably widen it in a crisis. Note also how the <em>bull spread</em> and the <em>protected put</em> need little margin: recognising offsets matters.");

    function value(portKey, S, vol) {
      var v = 0;
      MARGIN_PORTFOLIOS[portKey].legs.forEach(function (l) {
        if (l.type === "fut") { v += l.q * S; }
        else { v += l.q * BS.price(l.type, S, l.K, l.T, vol, 0.03).value; }
      });
      return v;
    }

    function draw() {
      var S0 = 100, vol0 = 0.25;
      var base = value(state.port, S0, vol0);
      var scen = [];
      [0, 1 / 3, 2 / 3, 1].forEach(function (f) {
        [1, -1].forEach(function (dir) {
          if (f === 0 && dir === -1) return;
          ["up", "down"].forEach(function (vd) {
            var ds = dir * f * state.range;
            var dv = (vd === "up" ? 1 : -1) * state.volRange;
            scen.push({
              name: (f === 0 ? "Spot unch" : "Spot " + (dir > 0 ? "+" : "−") + (f * state.range * 100).toFixed(1) + "%") + ", vol " + vd,
              S: S0 * (1 + ds), vol: Math.max(vol0 + dv, 0.02), wt: 1
            });
          });
        });
      });
      // Extreme scenarios, charged at 35% (SPAN convention)
      [1, -1].forEach(function (dir) {
        scen.push({
          name: "Extreme spot " + (dir > 0 ? "+" : "−") + (2 * state.range * 100).toFixed(1) + "% (35% charge)",
          S: S0 * (1 + dir * 2 * state.range), vol: vol0, wt: 0.35
        });
      });

      var html = "<table class='data'><tr><th>#</th><th>Scenario</th><th class='num'>Spot</th><th class='num'>Vol</th><th class='num'>P&L</th></tr>";
      var worst = 0, worstName = "—";
      scen.forEach(function (s, i) {
        var pnl = (value(state.port, s.S, s.vol) - base) * s.wt;
        var isWorst = pnl < worst;
        if (isWorst) { worst = pnl; worstName = s.name; }
        html += "<tr" + "><td>" + (i + 1) + "</td><td>" + s.name + "</td>" +
          "<td class='num'>" + s.S.toFixed(1) + "</td>" +
          "<td class='num'>" + (s.vol * 100).toFixed(1) + "%</td>" +
          "<td class='num' style='color:" + (pnl < 0 ? "#ff6b6b" : "#7bd88f") + "'>" + (pnl >= 0 ? "" : "−") + "$" + Math.abs(pnl).toFixed(0) + "</td></tr>";
      });
      html += "</table>";
      holder.innerHTML = html;
      roIM.set(worst < 0 ? "$" + Math.abs(worst).toFixed(0) : "$0", "neg");
      roScen.set(worstName);
    }
    draw();
  }

  window.WIDGETS = {
    "payoff-builder": payoffBuilder,
    "value-decomposition": valueDecomposition,
    "bs-pricer": bsPricer,
    "delta-gamma-explorer": deltaGammaExplorer,
    "gamma-pnl": gammaPnl,
    "theta-decay": thetaDecay,
    "vega-explorer": vegaExplorer,
    "portfolio-builder": portfolioBuilder,
    "scenario-grid": scenarioGrid,
    "vol-smile": volSmile,
    "margin-scanner": marginScanner
  };
})();
