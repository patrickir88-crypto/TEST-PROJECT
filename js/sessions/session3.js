/* Session 3 — Delta and gamma */
COURSE.sessions.push({
  id: "s3",
  num: 3,
  tag: "The Greeks",
  title: "Delta and gamma: direction and convexity",
  desc: "The first two Greeks — hedge ratios, why delta hedging is never enough, and where gamma risk concentrates.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Interpret delta as slope, hedge ratio and (approximate) probability",
      "Explain gamma as the rate of change of delta and identify where it peaks",
      "Show why a delta-hedged short option still loses money on any large move",
      "Connect gamma to expiry-day risk and margin model scan ranges"
    ]},

    { h2: "Delta: the first-order story" },
    { html: "<p><strong>Delta (Δ)</strong> is the change in option value for a $1 change in the underlying. Three equivalent readings, all worth internalising:</p><ul><li><strong>Slope:</strong> the gradient of the value-vs-spot curve. Calls: 0 to +1. Puts: −1 to 0.</li><li><strong>Hedge ratio:</strong> a call with Δ = 0.60 behaves, locally, like 0.60 units of the underlying. Selling 0.60 futures against it makes the package locally immune to small spot moves.</li><li><strong>Rough probability:</strong> delta approximates the (risk-neutral) chance the option expires in the money. A 25-delta put is roughly a one-in-four proposition.</li></ul><p>Delta moves with moneyness: deep ITM options have |Δ| ≈ 1 (they behave like the underlying), deep OTM options have Δ ≈ 0, and ATM options sit near ±0.5.</p>" },

    { h2: "Gamma: the risk of your risk" },
    { html: "<p><strong>Gamma (Γ)</strong> is the change in delta for a $1 change in the underlying — the curvature of the value function. It answers the question every hedger cares about: <em>how fast does my hedge go stale?</em></p><ul><li>Gamma is <strong>largest at the money</strong> and grows explosively as expiry approaches (for ATM options, Γ ~ 1/√T).</li><li>Long options ⇒ <strong>long gamma</strong>: your delta moves in your favour (picks up exposure as the market rallies, sheds it as it falls).</li><li>Short options ⇒ <strong>short gamma</strong>: your delta moves against you, and rehedging forces you to buy high and sell low.</li></ul>" },
    { widget: "delta-gamma-explorer" },
    { callout: { kind: "key", html: "<p>Delta and gamma are the first two terms of a Taylor expansion of the P&L: <code>ΔP&L ≈ Δ·δS + ½·Γ·(δS)²</code>. Delta captures direction; gamma captures the <em>size</em> of the move regardless of direction. A book that is delta-flat but short gamma is short 'big moves' — in either direction.</p>" } },

    { h2: "Why delta hedging is not enough" },
    { html: "<p>The most important single chart in options risk: hedge the delta, then jump the spot. The linear exposure vanishes; the curvature remains. A delta-hedged <em>long</em> option gains on any jump (and pays for it through theta, next session). A delta-hedged <em>short</em> option loses on any jump — quadratically in the size of the move.</p>" },
    { widget: "gamma-pnl" },
    { callout: { kind: "cro", html: "<p>Members will tell you their options books are 'delta-hedged' as if that meant 'hedged'. It does not. The 2018 Nasdaq Clearing default was a delta-neutral-looking spread position whose losses exploded when the Nordic–German power spread gapped. Your margin model's job is to charge for the curvature — which is why scenario-based models revalue portfolios on <em>large</em> spot shocks in both directions rather than relying on delta. Always ask: what does this portfolio lose on a move twice the size the margin model scans?</p>" } },

    { h2: "Gamma near expiry and pin risk" },
    { html: "<p>As expiry approaches, an ATM option's delta transitions from ~0.5 to either 0 or 1 over an ever-narrower band of spot. Gamma concentrates into a spike at the strike. Consequences:</p><ul><li><strong>Hedging becomes violent:</strong> tiny spot moves flip large deltas, forcing big rehedging flows — which can themselves move the market ('pinning' spot to heavily-open strikes, or amplifying moves away from them).</li><li><strong>Pin risk:</strong> with spot sitting exactly at the strike into the close, a short option holder does not know whether they will be assigned — so they do not know whether they will wake up with a large underlying position on settlement day.</li><li><strong>Expiry concentration:</strong> quarterly expiries concentrate this dynamic across the whole market simultaneously.</li></ul>" },
    { callout: { kind: "example", html: "<p>A member is short 50,000 ATM calls expiring tomorrow, delta-hedged this morning at Δ = 0.50 (long 25,000 futures). Spot rallies 1.5%: delta jumps to 0.80, so the member must buy 15,000 more futures into a rising market. Spot then falls back through the strike: delta collapses to 0.30 and they must dump 25,000 futures into a falling one. Same day, same 'hedged' book.</p>" } },

    { h2: "Check your understanding" },
    { quiz: {
      q: "A call has delta 0.40. To make a long position of 1,000 calls locally insensitive to small spot moves, you would:",
      options: [
        "Buy 400 units of the underlying",
        "Sell 400 units of the underlying",
        "Sell 1,000 units of the underlying",
        "Buy 600 units of the underlying"
      ],
      answer: 1,
      explain: "The calls carry +400 units of delta (1,000 × 0.40), so the offsetting hedge is short 400 units of the underlying. 'Locally' is the operative word — gamma means the 0.40 is already changing as spot moves."
    }},
    { quiz: {
      q: "Where is gamma at its maximum?",
      options: [
        "Deep in the money, where delta is largest",
        "At the money, and it grows as expiry approaches",
        "Deep out of the money, where the option is cheapest",
        "Gamma is constant across strikes for a given expiry"
      ],
      answer: 1,
      explain: "Gamma peaks ATM — that is where delta transitions fastest between 0 and 1 — and the peak sharpens as time to expiry shrinks (Γ ~ 1/√T for ATM). Short-dated ATM options are the gamma hot zone; deep ITM/OTM options have little gamma because their deltas are already pinned near 1 or 0."
    }},
    { quiz: {
      q: "A market maker is short options and delta-hedges continuously. Over a day when the underlying gaps 5% at the open, their gamma P&L is:",
      options: [
        "Positive if the gap was upward",
        "Roughly zero, because the delta hedge protects them",
        "Negative regardless of the gap's direction, and roughly proportional to the square of the move",
        "Positive, because short options earn theta"
      ],
      answer: 2,
      explain: "Short gamma loses on moves in either direction: P&L ≈ ½·Γ·(δS)² with Γ < 0. A gap is the worst case because there is no opportunity to rehedge along the way. Theta income accrues with time, not with the move, and one day's theta is small against a 5% gap."
    }},
    { quiz: {
      q: "Why does a scenario-based margin model revalue option portfolios at large up AND down spot shocks, rather than charging margin on net delta?",
      options: [
        "Because regulators require symmetric treatment of buyers and sellers",
        "Because net delta can be zero while the portfolio still loses heavily on any large move — curvature (gamma) and vol exposure are invisible to a delta-based charge",
        "Because delta cannot be calculated for American options",
        "Because it is computationally cheaper than computing Greeks"
      ],
      answer: 1,
      explain: "A delta-neutral short straddle has zero linear exposure and severe losses both ways. Only full revaluation at material shocks (or higher-order approximations) captures this. This is the core design logic of SPAN-style and VaR-based options margin, covered in Session 7."
    }},
    { quiz: {
      q: "'Pin risk' at expiry refers to:",
      options: [
        "The risk that an option's price is pinned at its intrinsic value",
        "Uncertainty over assignment when spot settles at (or very near) the strike, leaving a short option holder unsure whether they will inherit a large underlying position",
        "The risk of margin calls being issued at expiry",
        "The tendency of implied volatility to fall at expiry"
      ],
      answer: 1,
      explain: "With spot at the strike into expiry, exercise/assignment is effectively a coin flip, so the short side cannot know their post-expiry underlying position — an unhedgeable, operationally driven risk. CCPs monitor open interest concentrated at near-the-money strikes into expiry for exactly this reason."
    }},

    { takeaways: [
      "Delta = slope, hedge ratio, and rough ITM probability. It ranges 0→1 for calls, −1→0 for puts.",
      "Gamma = how fast delta changes. It peaks ATM and explodes near expiry; it is the reason hedges go stale.",
      "P&L ≈ Δ·δS + ½Γ(δS)²: delta-neutral is not risk-neutral. Short gamma loses on any large move, quadratically.",
      "Rehedging a short-gamma book means buying high and selling low — and in size, it can amplify the very moves that hurt it.",
      "Margin models must charge for curvature via full revaluation at large two-sided shocks; expiry-day gamma and pin risk warrant specific monitoring."
    ]}
  ]
});
