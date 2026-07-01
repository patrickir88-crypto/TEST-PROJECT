/* Session 4 — Theta, vega, rho and higher-order Greeks */
COURSE.sessions.push({
  id: "s4",
  num: 4,
  tag: "The Greeks",
  title: "Theta, vega and rho: time, volatility and rates",
  desc: "Time decay as the price of gamma, volatility exposure as the dominant hidden risk, plus the second-order Greeks worth knowing by name.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Explain theta and why it accelerates into expiry for ATM options",
      "Understand the theta–gamma trade-off: decay is the rent paid for convexity",
      "Quantify vega exposure and explain why vol shocks dominate options stress losses",
      "Recognise the second-order Greeks (vanna, volga, charm) and when they matter"
    ]},

    { h2: "Theta: time decay" },
    { html: "<p><strong>Theta (Θ)</strong> is the change in option value per day of elapsed time, all else frozen. For a long option theta is (almost always) negative — optionality is a wasting asset. Key shape facts:</p><ul><li>ATM theta <strong>accelerates</strong> into expiry (Θ ~ 1/√T): an ATM option loses value slowly at 6 months and rapidly in the final weeks.</li><li>Deep ITM/OTM options have little time value left, so little theta.</li><li>Theta is the mirror image of gamma: strikes and maturities with the most gamma have the most decay.</li></ul>" },
    { widget: "theta-decay" },
    { callout: { kind: "key", html: "<p><strong>Theta is the rent paid for gamma.</strong> In a Black–Scholes world, a delta-hedged long option loses theta each day and earns ½Γ(δS)² from realised moves; the two exactly offset if the market realises the implied volatility. Every option position is therefore a bet: <em>will realised volatility exceed what I paid (implied)?</em> Long options win if markets move more than implied; short options win if they move less.</p>" } },

    { h2: "Vega: volatility exposure" },
    { html: "<p><strong>Vega</strong> is the change in option value for a 1-point move in implied volatility (e.g. 25% → 26%). Shape facts:</p><ul><li>Vega peaks <strong>at the money</strong> and, unlike gamma, is <strong>largest for long-dated options</strong> (vega ~ √T). A 1-year ATM option has roughly twice the vega of a 3-month one.</li><li>Short-dated options are gamma-heavy and vega-light; long-dated options are the reverse. A book can be flat in one and dangerously exposed in the other.</li></ul>" },
    { widget: "vega-explorer" },
    { html: "<p>Why vega deserves a CRO's particular respect:</p><ul><li><strong>Vol jumps, it doesn't drift.</strong> VIX-style index vols went from ~17 to 80+ in October 2008, doubled in a single day in February 2018 (the 'Volmageddon' that killed several short-vol products), and hit 82 in March 2020.</li><li><strong>Vol shocks hit the whole surface at once</strong> — every option on the book reprices simultaneously, so vega losses aggregate across positions that look diversified by strike and expiry.</li><li><strong>Spot and vol are correlated</strong> (equities: spot down ⇒ vol up), so a book that is short puts is doubly hurt in a sell-off: delta loses and vega loses together.</li></ul>" },
    { callout: { kind: "cro", html: "<p>Margin implication: a price-only scan understates options risk badly. Any credible options margin model shocks <strong>spot and vol jointly</strong>, with the vol shock calibrated to stressed history (2008, 2018, 2020) — and the spot-down/vol-up corner is usually the binding scenario for real member portfolios. When reviewing a model, ask to see the vol scan range and the evidence it would have covered those episodes at the model's stated confidence level.</p>" } },

    { h2: "Rho and the funding Greeks" },
    { html: "<p><strong>Rho (ρ)</strong> is sensitivity to interest rates — positive for calls, negative for puts, growing with maturity. For short-dated exchange-traded options it is usually the smallest Greek, but do not dismiss rates entirely: discounting, forward levels and dividend assumptions all feed the forward price the option is really struck against, and rate volatility itself became material again in 2022–23. For options on bond futures or STIR futures, rates are of course the underlying itself, not a side effect.</p>" },

    { h2: "Second-order Greeks worth knowing by name" },
    { html: "<table class='data'><tr><th>Greek</th><th>What it measures</th><th>When it bites</th></tr><tr><td><strong>Vanna</strong></td><td>Change of delta when vol moves (∂Δ/∂σ)</td><td>Skewed books: a vol spike shifts your deltas even with spot unchanged — hedges silently drift</td></tr><tr><td><strong>Volga</strong></td><td>Convexity in vol (∂vega/∂σ)</td><td>OTM-heavy books: vega itself grows as vol rises, so vol losses compound in a spike</td></tr><tr><td><strong>Charm</strong></td><td>Delta decay with time (∂Δ/∂t)</td><td>Expiry weeks: deltas walk away overnight even in a flat market</td></tr></table>" },
    { html: "<p>You will not set policy in terms of vanna. But when a risk team explains that a 'hedged' member portfolio lost money because vol spiked and dragged the deltas, you want to recognise that as vanna — a real, named, measurable effect — rather than noise.</p>" },

    { h2: "Check your understanding" },
    { quiz: {
      q: "An ATM option with 6 months to expiry loses value through theta at a certain daily rate. As it approaches its final two weeks (still ATM), that daily decay:",
      options: [
        "Slows, because there is less value left to lose",
        "Stays constant — decay is linear",
        "Accelerates markedly (theta grows roughly like 1/√T)",
        "Becomes positive"
      ],
      answer: 2,
      explain: "ATM time value ≈ 0.4·S·σ·√T, so its daily loss grows as T shrinks — the decay curve steepens into expiry. This is the same 1/√T behaviour as gamma, and no accident: theta and gamma are two sides of the same trade."
    }},
    { quiz: {
      q: "'Theta is the rent paid for gamma' means:",
      options: [
        "Option buyers pay exchange fees proportional to gamma",
        "A delta-hedged long option loses theta daily but earns ½Γ(δS)² when spot moves; the position profits overall only if realised volatility exceeds the implied volatility paid",
        "Theta and gamma always have the same sign",
        "Sellers of options pay theta to buyers"
      ],
      answer: 1,
      explain: "Decay and convexity are the two legs of the volatility trade. If the market realises exactly the implied vol, they cancel; realise more and long options win, realise less and short options win. This reframes every option position as a view on realised vs implied volatility."
    }},
    { quiz: {
      q: "Which book carries the most vega?",
      options: [
        "Long 1,000 one-week ATM straddles",
        "Long 1,000 one-year ATM straddles",
        "Long 1,000 one-week deep-OTM puts",
        "Short 1,000 one-week ATM straddles"
      ],
      answer: 1,
      explain: "Vega scales with √T, so the 1-year straddles carry roughly 7× the vega of one-week straddles of the same size. The one-week positions are the gamma-heavy ones. Maturity determines whether a book's dominant risk is gamma (short-dated) or vega (long-dated)."
    }},
    { quiz: {
      q: "In an equity market crash, a member who is short OTM index puts typically suffers:",
      options: [
        "Delta losses only — vol is irrelevant once the move happens",
        "Vega losses only — puts have no delta",
        "Compounding losses: delta (spot falls), gamma (delta grows as spot approaches the strikes), and vega (implied vol spikes) all hit the same direction at once",
        "Gains, because the puts they sold decay faster in a crash"
      ],
      answer: 2,
      explain: "Spot-down/vol-up correlation means every Greek turns against a short-put book simultaneously — and volga makes the vega grow as vol rises. This 'all Greeks one way' pile-up is why the spot-down/vol-up corner is usually the binding margin scenario, and why short-put concentrations deserve specific limits."
    }},
    { quiz: {
      q: "A member's options book was delta-flat at last night's close. This morning implied vol has jumped 10 points with spot unchanged, and the book now shows a large delta. The effect responsible is:",
      options: ["Charm", "Vanna", "Rho", "Theta"],
      answer: 1,
      explain: "Vanna is the sensitivity of delta to volatility. Books with skew exposure (e.g. short OTM puts, long OTM calls) see deltas shift when vol moves even without any spot move. Charm is delta's drift with time; both mean 'delta-hedged' is a statement that expires quickly."
    }},

    { takeaways: [
      "Theta is the daily cost of holding optionality; ATM decay accelerates into expiry (~1/√T).",
      "Theta and gamma are a package: every option position is a bet on realised vs implied volatility.",
      "Vega peaks ATM and grows with √T — long-dated books are vol books. Vol jumps discontinuously and repriced entire surfaces in 2008, 2018 and 2020.",
      "Spot-down/vol-up correlation makes short-put books lose on every Greek simultaneously; margin models must shock spot and vol jointly.",
      "Vanna, volga and charm explain why hedges drift without any spot move — know them by name when reviewing risk explanations."
    ]}
  ]
});
