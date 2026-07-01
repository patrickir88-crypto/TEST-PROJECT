/* Session 5 — Valuing and risk-measuring an options portfolio */
COURSE.sessions.push({
  id: "s5",
  num: 5,
  tag: "Portfolio",
  title: "Valuing an options portfolio: aggregation, scenarios, full revaluation",
  desc: "From single options to a book: netting Greeks, why Greek aggregation breaks down in stress, and scenario grids as the honest answer.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Mark a multi-leg options portfolio to market and aggregate its Greeks",
      "Recognise the standard spread structures (straddles, strangles, collars, verticals) and their risk shapes",
      "Explain when Greek-based (Taylor) risk measures are adequate and when full revaluation is required",
      "Read a spot×vol scenario P&L grid — the workhorse of options portfolio risk"
    ]},

    { h2: "From positions to portfolio" },
    { html: "<p>Valuing an options portfolio is conceptually simple: <strong>mark every leg with the pricing model and the current surface, multiply by position size, and sum</strong>. Greeks aggregate the same way — the portfolio's delta is the position-weighted sum of leg deltas, and likewise for gamma, vega, theta.</p><p>The subtleties are all in the inputs and the interpretation:</p><ul><li><strong>Marks:</strong> each leg needs the right implied vol from a validated surface (Session 6), not one flat number.</li><li><strong>Netting:</strong> longs offset shorts in the same or similar strikes — but 'similar' is doing a lot of work. Offsets that hold in calm markets can decay in stress.</li><li><strong>Locality:</strong> aggregated Greeks describe the book <em>here</em>, at today's spot and vol. Move away and every Greek changes — that is precisely what gamma, vanna and volga measure.</li></ul>" },
    { widget: "portfolio-builder" },

    { h2: "The standard structures and their shapes" },
    { html: "<table class='data'><tr><th>Structure</th><th>Legs</th><th>Risk shape</th></tr><tr><td>Straddle</td><td>Call + put, same strike</td><td>Long: pays on any big move (long gamma/vega, bleeds theta). Short: earns theta, loses on any big move — the classic short-vol trade.</td></tr><tr><td>Strangle</td><td>OTM call + OTM put</td><td>Cheaper straddle; short strangles look safe for longer, then lose faster once a wing is breached.</td></tr><tr><td>Vertical spread</td><td>Long + short same-type options, different strikes</td><td>Capped payoff both ways — bounded risk, modest margin.</td></tr><tr><td>Collar</td><td>Long underlying + long put + short call</td><td>Bracketed outcome; a hedged, insurance-like package.</td></tr><tr><td>Risk reversal</td><td>Long OTM call + short OTM put (or reverse)</td><td>Synthetic directional position with heavy skew/vanna exposure.</td></tr><tr><td>Calendar spread</td><td>Same strike, different expiries</td><td>Bets on the term structure of vol; exposed to vol-surface twists that single-number vega misses.</td></tr></table>" },
    { callout: { kind: "key", html: "<p>Net Greeks can be almost arbitrarily misleading about tail risk. A short straddle is delta-neutral. A calendar spread can be vega-neutral by the numbers yet lose heavily if short-dated vol spikes while long-dated vol sits still. <strong>Zero net sensitivity is not zero risk — it usually just means the risk is hiding in a higher order or a relative move.</strong></p>" } },

    { h2: "Taylor approximation vs full revaluation" },
    { html: "<p>Two ways to estimate what a portfolio loses in a scenario:</p><ul><li><strong>Greek (Taylor) approximation:</strong> ΔP&L ≈ Δ·δS + ½Γ·(δS)² + vega·δσ + Θ·δt. Fast, additive, fine for small moves and intraday monitoring.</li><li><strong>Full revaluation:</strong> reprice every leg with the model at the shocked spot/vol/time. Slower, but exact for the scenario — and the only honest method for the large shocks that matter for margin and stress testing, because Greeks themselves change as the market moves.</li></ul><p>For a short option near the strike, a Taylor estimate at a ±15% shock can be wrong by multiples. Every serious margin and stress framework for options uses full revaluation; Greeks are for monitoring and attribution, not for tails.</p>" },
    { callout: { kind: "example", html: "<p>Short 100 ATM calls (K=100, 1 month, vol 25%): delta ≈ −52, gamma ≈ −5.5 per book. A delta-based estimate of a +15% spot move says lose ~$780. Adding the gamma term says ~$1,400. Full revaluation says ~$1,050 <em>plus</em> whatever vol does — and in a 15% rally vol will not sit still. The right answer needs the model and a joint scenario, not a formula on last night's Greeks.</p>" } },

    { h2: "The scenario grid: the workhorse view" },
    { html: "<p>The standard presentation of options portfolio risk — on trading desks, in CCP margin engines, and in board risk packs — is a <strong>matrix of full-revaluation P&L over joint spot and vol shocks</strong>. It shows in one picture what pages of Greeks cannot: where the losses are, how fast they grow, and whether they come from direction, convexity or vol.</p>" },
    { widget: "scenario-grid" },
    { callout: { kind: "cro", html: "<p>Read a scenario grid the way you would read a heat map of member exposure: <strong>(1)</strong> where is the worst cell and is it inside or outside the margin scan range; <strong>(2)</strong> is the P&L convex — do losses accelerate at the grid edge (short gamma) — because if so, the cells just <em>beyond</em> your grid are the story; <strong>(3)</strong> which risk factor drives it — a book whose worst cell is on the vol axis needs a different conversation than a directional one. For member portfolios, insist on seeing grids extended well beyond the margin scan range.</p>" } },

    { h2: "Check your understanding" },
    { quiz: {
      q: "A portfolio's net delta is +0.5 (essentially flat) and its net gamma is −45. The most accurate description is:",
      options: [
        "The book is hedged",
        "The book is directionally flat right now but loses on any large move in either direction — and its delta will lurch as soon as spot moves",
        "The book profits from large moves",
        "The book has no options in it"
      ],
      answer: 1,
      explain: "Large negative gamma with flat delta is the short-straddle signature: locally quiet, quadratically lossy on big moves, with deltas that swing violently once spot starts moving. Net delta alone would classify this book as riskless — which is exactly why delta-only risk measures fail for options."
    }},
    { quiz: {
      q: "Why do margin and stress frameworks use full revaluation rather than Greek approximations for large shocks?",
      options: [
        "Full revaluation is faster to compute",
        "Greeks are proprietary to each member",
        "Greeks are local derivatives: they themselves change as spot and vol move, so a Taylor estimate extrapolated to a large shock can misstate losses by multiples — especially for short options near the strike",
        "Regulators prohibit the use of Greeks"
      ],
      answer: 2,
      explain: "A Taylor expansion is accurate only near the point it was computed. At margin-sized shocks (±15% spot, +10 vol points) the curvature of the curvature matters, so honest scenario P&L requires repricing every leg. Greeks remain the right tool for real-time monitoring and P&L attribution."
    }},
    { quiz: {
      q: "A member is short 3-month straddles and long 1-year straddles, sized so net vega ≈ 0. Which risk remains?",
      options: [
        "None — vega-neutral means vol-immune",
        "Term-structure risk: if short-dated vol spikes while long-dated vol lags (the usual crisis pattern), both legs lose relative to the hedge assumption",
        "Only interest-rate risk",
        "Only dividend risk"
      ],
      answer: 1,
      explain: "A single net vega number assumes the whole vol surface moves in parallel. In stress, short-dated vol typically jumps far more than long-dated vol. Vega must be bucketed by expiry (and strike) to see this — one more example of netting that holds in calm and fails in stress."
    }},
    { quiz: {
      q: "On a spot×vol scenario grid for a member's book, the worst loss sits at the corner cell: spot −15%, vol +10 points, and losses roughly quadruple from the −7.5% column to the −15% column. What should concern you most?",
      options: [
        "Nothing — the worst case is identified and margined",
        "The acceleration: losses that quadruple across the grid suggest severe short gamma, so cells beyond the grid edge (−20%, −25%) are likely far worse than the margin scan captures",
        "The vol axis is irrelevant and can be dropped",
        "The grid should use smaller shocks"
      ],
      answer: 1,
      explain: "Convex loss growth at the grid boundary is the signature of short-gamma/short-vol books: the margin scan range becomes a cliff edge, not a bound. This drives stress-testing beyond margin, concentration add-ons, and default-fund sizing — Session 7 and 8 territory."
    }},
    { quiz: {
      q: "Which structure has strictly bounded loss no matter what the market does?",
      options: [
        "Short strangle",
        "Bull call spread (long call K=100, short call K=110)",
        "Short straddle",
        "Short put"
      ],
      answer: 1,
      explain: "A vertical spread's payoff is capped at both ends: the long K=100 call covers the short K=110 call above 110, and below 100 both expire worthless — worst case is the net premium paid. Recognising such offsets is why portfolio-based margin charges a bull spread far less than the sum of its legs."
    }},

    { takeaways: [
      "Portfolio value = Σ (position × model price at the leg's own implied vol); Greeks aggregate linearly the same way.",
      "Net Greeks describe the book only locally — zero net sensitivity usually means risk is hiding in higher orders or relative moves (term structure, skew).",
      "Taylor/Greek estimates are for monitoring; margin-sized and stress-sized shocks demand full revaluation.",
      "The spot×vol full-revaluation grid is the workhorse view of options portfolio risk: find the worst cell, check for convexity at the edges, identify the driving factor.",
      "Loss acceleration at the edge of the scanned grid is the red flag: it means the true tail lives beyond what margin covers."
    ]}
  ]
});
