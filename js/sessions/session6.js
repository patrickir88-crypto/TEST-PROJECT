/* Session 6 — Volatility smile, skew and surfaces */
COURSE.sessions.push({
  id: "s6",
  num: 6,
  tag: "Volatility",
  title: "The volatility surface: smile, skew and why it exists",
  desc: "Implied vol is not one number. What the surface's shape tells you about crash pricing, and why surface risk is model risk for a CCP.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Describe the volatility smile/skew and term structure, and read a vol surface",
      "Explain why the skew exists (fat tails, crash fear, leverage effect)",
      "Understand sticky-strike vs sticky-delta surface dynamics in one minute each",
      "Identify where surface construction becomes model risk for valuation and margin"
    ]},

    { h2: "One underlying, many implied vols" },
    { html: "<p>If Black–Scholes were literally true, every option on an underlying would imply the same volatility. In reality, implied vol varies systematically by strike and expiry. Plotted across both, this is the <strong>volatility surface</strong> — the market's full, traded description of the return distribution it expects.</p><ul><li><strong>Smile/skew (across strike):</strong> in equity and index markets, low strikes (OTM puts) trade at markedly higher IV than ATM; high strikes trade lower or flat. FX tends to show a more symmetric smile; commodities often skew the other way (calls rich) where the feared shock is upward — e.g. energy supply squeezes.</li><li><strong>Term structure (across expiry):</strong> usually gently upward-sloping in calm markets; in a crisis it <strong>inverts</strong> — short-dated vol spikes far above long-dated as the market prices immediate turmoil but eventual normalisation.</li></ul>" },
    { widget: "vol-smile" },

    { h2: "Why the skew exists" },
    { html: "<p>The equity index skew is one of the most persistent facts in finance (it appeared, tellingly, right after the crash of October 1987). Three reinforcing explanations:</p><ul><li><strong>Fat left tails:</strong> real return distributions have more crash probability than the lognormal assumption; OTM puts are worth more than Black–Scholes says, which shows up as higher IV at low strikes.</li><li><strong>Crash insurance demand:</strong> institutions structurally buy downside protection and sell upside (covered calls), tilting flow-driven pricing the same way.</li><li><strong>Leverage/feedback effect:</strong> falling prices genuinely raise future volatility (leverage rises, deleveraging flows kick in), so spot-down/vol-up is embedded in the market's dynamics, not just its fears.</li></ul>" },
    { callout: { kind: "key", html: "<p>The surface is the market's honest confession about tails. Reading it is a risk skill: a steepening put skew says crash protection is being bid; an inverting term structure says the market expects trouble <em>now</em>. Vol surfaces move before many other risk indicators.</p>" } },

    { h2: "How the surface moves: sticky strike vs sticky delta" },
    { html: "<p>When spot moves, does each <em>strike</em> keep its vol, or does each <em>moneyness level</em> keep its vol? The two conventions give different Greeks:</p><ul><li><strong>Sticky strike:</strong> IV at each fixed strike stays put as spot moves. Roughly true in orderly, range-bound markets.</li><li><strong>Sticky delta/moneyness:</strong> the smile rides along with spot, so a given delta keeps its vol. Closer to reality in trending or stressed markets.</li></ul><p>The choice changes measured deltas (via vanna) and therefore hedge ratios and margin sensitivity to spot moves. There is no universally right answer — which is exactly why the assumption should be explicit, tested, and owned by model governance rather than buried in a pricing library.</p>" },

    { h2: "Surface construction is model risk" },
    { html: "<p>A CCP marks and margins thousands of option series off a fitted surface. The construction pipeline — collect quotes, filter stale/crossed ones, fit a parametric or interpolated surface, extrapolate the wings — contains judgment at every step. Where it typically goes wrong:</p><ul><li><strong>Illiquid wings:</strong> deep OTM strikes may not have traded for days; the fitted wing is an extrapolation. Yet those are precisely the strikes that explode in a default scenario.</li><li><strong>Arbitrage consistency:</strong> a badly fitted surface can imply negative probabilities (butterfly arbitrage) or calendar arbitrage — a symptom that marks, and hence margins, are unreliable.</li><li><strong>Stale-quote gaming:</strong> members' own marks or thin quotes can be nudged to flatter their portfolio's valuation — settlement-price governance matters.</li><li><strong>Crisis behaviour:</strong> quote quality collapses exactly when the surface matters most; the fitting methodology needs stressed-market fallbacks.</li></ul>" },
    { callout: { kind: "cro", html: "<p>Questions to ask your model validation team about the options surface: How are wing vols extrapolated beyond the last liquid quote, and what does margin look like under an alternative extrapolation? Are fitted surfaces checked daily for static arbitrage? What is the fallback when quotes vanish in stress? Who can override marks, under what governance, and is every override logged and reviewed? The 90%-strike puts that decide a default loss will be marked off the least reliable part of this pipeline.</p>" } },

    { h2: "Check your understanding" },
    { quiz: {
      q: "In equity index options, the typical skew means:",
      options: [
        "OTM calls trade at higher implied vol than OTM puts",
        "OTM puts trade at higher implied vol than ATM options — the market charges up for crash protection",
        "All strikes trade at the same implied vol",
        "Implied vol is always below realised vol"
      ],
      answer: 1,
      explain: "Low-strike (put-side) IV sits above ATM IV in equity indices — persistent since the 1987 crash. It reflects fat left tails, structural demand for downside protection, and the leverage effect. Commodity markets can skew the opposite way when the feared shock is a price spike."
    }},
    { quiz: {
      q: "A margin model marks all options off a single flat ATM vol instead of the fitted surface. Its most dangerous systematic error is:",
      options: [
        "Overpricing ATM options",
        "Underpricing deep OTM puts — the exact instruments that explode in a crash and dominate default losses",
        "Overstating margin for all portfolios equally",
        "No error: vol differences across strikes wash out"
      ],
      answer: 1,
      explain: "Skew means OTM puts carry the highest IV; flat-vol marking undervalues them and under-margins their sellers. The error is concentrated precisely in crash scenarios — the ones margin exists to cover. (The interactive smile widget above shows the price gap directly.)"
    }},
    { quiz: {
      q: "During a market crisis, the vol term structure typically:",
      options: [
        "Steepens upward — long-dated vol rises most",
        "Stays parallel — all expiries move together",
        "Inverts — short-dated vol spikes far above long-dated vol as the market prices immediate turmoil",
        "Flattens to zero"
      ],
      answer: 2,
      explain: "Crises price near-term chaos and eventual mean reversion, so 1-month vol can double while 2-year vol moves modestly. This is why single-number vega and parallel vol shocks understate risk for calendar-spread books, and why margin vol scenarios should include term-structure twists."
    }},
    { quiz: {
      q: "'Sticky strike vs sticky delta' matters to a CRO because:",
      options: [
        "It determines exchange trading hours",
        "It only affects exotic options",
        "The assumed surface dynamic changes measured deltas and scenario losses — so it silently changes hedge ratios and margin outcomes, and should be an explicit, validated modelling choice",
        "Sticky delta is illegal under EMIR"
      ],
      answer: 2,
      explain: "How the surface is assumed to move with spot feeds directly into risk sensitivities (via vanna) and scenario P&L. Neither convention is always right; the risk is the assumption being implicit and untested. This is a model-governance item, not a trading detail."
    }},
    { quiz: {
      q: "Why are the 'wings' of the fitted surface (deep OTM strikes) a specific model-risk concern for a clearing house?",
      options: [
        "They have the largest open interest",
        "They are marked from the fewest, stalest quotes and rely on extrapolation — yet they are exactly the strikes whose values and margins matter most in a default-grade market move",
        "They have zero vega",
        "They cannot be cleared"
      ],
      answer: 1,
      explain: "Liquidity concentrates near the money; the wings are fitted, not observed. But default losses are decided at the wings. Sensitivity of margin to the wing-extrapolation method is a standard (and revealing) model-validation test."
    }},

    { takeaways: [
      "Implied vol varies by strike (smile/skew) and expiry (term structure); the surface is the market's traded picture of the return distribution, tails included.",
      "Equity put skew = crash-fear pricing: fat tails + protection demand + leverage effect. It has been permanent since 1987.",
      "Crisis pattern: short-dated vol spikes, term structure inverts, skew steepens — margin scenarios should include twists, not just parallel vol shifts.",
      "Sticky-strike vs sticky-delta is a real modelling choice that changes deltas and margins; make it explicit and validated.",
      "Surface construction (especially wing extrapolation and stale-quote handling) is a core model-risk and governance topic for any CCP clearing options."
    ]}
  ]
});
