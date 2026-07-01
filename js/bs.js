/* ============================================================
   bs.js — Black-Scholes pricing and Greeks
   All rates/vols are decimals (0.20 = 20%), T in years.
   Greeks conventions used throughout the course:
     delta  : per 1 unit of spot
     gamma  : change in delta per 1 unit of spot
     vega   : per 1 vol point (1% absolute change in sigma)
     theta  : per calendar day
     rho    : per 1% change in rates
   ============================================================ */
(function () {
  "use strict";

  // Standard normal PDF
  function phi(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  }

  // Standard normal CDF — Abramowitz & Stegun 7.1.26 via erf, |err| < 1.5e-7
  function N(x) {
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * ax);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return 0.5 * (1 + sign * y);
  }

  function d1(S, K, T, sigma, r) {
    return (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  }

  // Full pricing + greeks. type: 'call' | 'put'
  function price(type, S, K, T, sigma, r) {
    if (T <= 0) {
      // At expiry: intrinsic value, degenerate greeks
      var intr = type === "call" ? Math.max(S - K, 0) : Math.max(K - S, 0);
      var dlt = type === "call" ? (S > K ? 1 : 0) : (S < K ? -1 : 0);
      return { value: intr, delta: dlt, gamma: 0, vega: 0, theta: 0, rho: 0, d1: NaN, d2: NaN };
    }
    var _d1 = d1(S, K, T, sigma, r);
    var _d2 = _d1 - sigma * Math.sqrt(T);
    var df = Math.exp(-r * T);
    var val, delta, theta, rho;

    if (type === "call") {
      val = S * N(_d1) - K * df * N(_d2);
      delta = N(_d1);
      theta = (-S * phi(_d1) * sigma / (2 * Math.sqrt(T)) - r * K * df * N(_d2)) / 365;
      rho = K * T * df * N(_d2) / 100;
    } else {
      val = K * df * N(-_d2) - S * N(-_d1);
      delta = N(_d1) - 1;
      theta = (-S * phi(_d1) * sigma / (2 * Math.sqrt(T)) + r * K * df * N(-_d2)) / 365;
      rho = -K * T * df * N(-_d2) / 100;
    }
    var gamma = phi(_d1) / (S * sigma * Math.sqrt(T));
    var vega = S * phi(_d1) * Math.sqrt(T) / 100; // per vol point

    return { value: val, delta: delta, gamma: gamma, vega: vega, theta: theta, rho: rho, d1: _d1, d2: _d2 };
  }

  function intrinsic(type, S, K) {
    return type === "call" ? Math.max(S - K, 0) : Math.max(K - S, 0);
  }

  // Payoff at expiry for one contract, per unit of underlying
  function payoff(type, side, S, K, premium) {
    var sgn = side === "long" ? 1 : -1;
    return sgn * (intrinsic(type, S, K) - premium);
  }

  window.BS = { phi: phi, N: N, d1: d1, price: price, intrinsic: intrinsic, payoff: payoff };
})();
