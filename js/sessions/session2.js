/* Session 2 — Pricing: what drives option value */
COURSE.sessions.push({
  id: "s2",
  num: 2,
  tag: "Foundations",
  title: "What drives an option's price: Black–Scholes and implied volatility",
  desc: "The five pricing inputs, the intuition behind Black–Scholes, put-call parity, and why implied volatility is the market's true traded quantity.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Name the five inputs to an option price and the direction each pushes value",
      "Explain the intuition (not just the formula) behind Black–Scholes",
      "Use put-call parity as a no-arbitrage sanity check",
      "Define implied volatility and explain why options desks quote vol, not price"
    ]},

    { h2: "Five inputs, one price" },
    { html: "<p>Every standard option pricing model takes the same five inputs. Know the direction of each sensitivity cold — they become the Greeks in the next two sessions:</p>" },
    { html: "<table class='data'><tr><th>Input</th><th>Call value</th><th>Put value</th><th>Greek</th></tr><tr><td>Spot price S ↑</td><td>↑</td><td>↓</td><td>Delta</td></tr><tr><td>Strike K ↑</td><td>↓</td><td>↑</td><td>—</td></tr><tr><td>Volatility σ ↑</td><td>↑</td><td>↑</td><td>Vega</td></tr><tr><td>Time to expiry T ↑</td><td>↑</td><td>↑ (usually)</td><td>Theta</td></tr><tr><td>Interest rate r ↑</td><td>↑</td><td>↓</td><td>Rho</td></tr></table>" },
    { callout: { kind: "key", html: "<p>Volatility raises the value of <strong>both</strong> calls and puts. The option holder owns the upside of big moves and has walked away from the downside — so more dispersion in outcomes is unambiguously good for the holder. Optionality is <em>long uncertainty</em>.</p>" } },

    { h2: "Black–Scholes: the intuition that matters" },
    { html: "<p>The Black–Scholes–Merton model prices a European option by a replication argument: a continuously rebalanced portfolio of the underlying and cash can reproduce the option's payoff, so the option must cost the same as that replicating portfolio, or there is an arbitrage. The result for a call:</p>" },
    { formula: "C = S·N(d₁) − K·e<sup>−rT</sup>·N(d₂) &nbsp;&nbsp;&nbsp; d₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T), &nbsp; d₂ = d₁ − σ√T" },
    { html: "<p>You do not need to manipulate this algebra as a CRO, but three readings of it are genuinely useful:</p><ul><li><strong>N(d₂)</strong> is (in risk-neutral terms) the probability the option finishes in the money.</li><li><strong>N(d₁)</strong> is the option's delta — the hedge ratio of the replicating portfolio.</li><li>The formula says a call = <em>(probability-weighted asset received)</em> − <em>(probability-weighted strike paid, discounted)</em>.</li></ul><p>The model's famous assumptions — continuous frictionless hedging, constant volatility, lognormal returns, no jumps — are all violated in real markets. That is not a footnote: the violations are precisely where risk management earns its keep (Sessions 6–8).</p>" },
    { widget: "bs-pricer" },

    { h2: "Put-call parity: your free sanity check" },
    { html: "<p>For European options on the same strike and expiry, no model is needed at all to establish:</p>" },
    { formula: "C − P = S − K·e<sup>−rT</sup>" },
    { html: "<p>A long call plus a short put replicates a forward purchase at K, so their price difference must equal the value of that forward. Parity is enforced by arbitrage, and it gives a CRO two practical tools:</p><ul><li><strong>Validation:</strong> if a pricing feed or a member's marks violate parity materially, something is wrong (bad data, stale quotes, or manipulation).</li><li><strong>Equivalence:</strong> synthetic positions have identical risk to their outright equivalents. A short put plus short underlying <em>is</em> a short call — margin and risk systems must see through the packaging.</li></ul>" },
    { callout: { kind: "example", html: "<p>S = $100, K = $100, T = 1y, r = 3%. Parity requires C − P = 100 − 100·e<sup>−0.03</sup> ≈ $2.96. If the call trades at $10.50, the put must trade near $7.54. If it is offered at $6.80, an arbitrageur can lock in the difference — and a risk manager should ask why the market is broken.</p>" } },

    { h2: "Implied volatility: the market's traded quantity" },
    { html: "<p>Of the five inputs, four are observable (spot, strike, time, rates). Volatility is not. In practice the logic runs <em>backwards</em>: the market agrees an option price, and the volatility that makes Black–Scholes reproduce that price is the <strong>implied volatility (IV)</strong>.</p><p>Professionals quote and think in vol because it strips out the mechanical effects of spot, strike and time, leaving the pure price of uncertainty. Saying an option 'trades at 24 vol' is meaningful across strikes and expiries in a way dollar prices are not.</p><ul><li>Implied vol is <strong>forward-looking</strong> — it embeds expected events (earnings, elections, central bank meetings) and a risk premium.</li><li>It usually exceeds subsequently realised volatility (the <strong>volatility risk premium</strong>) — which is exactly why systematically selling options looks profitable until it very much is not.</li><li>It moves fast in stress: index IV can double or triple in days, repricing every option on the book simultaneously.</li></ul>" },
    { callout: { kind: "cro", html: "<p>For a clearing house, implied volatility is both an <strong>input</strong> (options are marked and margined off vol surfaces) and a <strong>risk factor</strong> (margin models must shock it). Two questions to ask of any options margin model: <em>where do the vol marks come from and how are they validated?</em> and <em>how large a vol shock does the model scan, and would it have covered 2008, 2018 and 2020?</em></p>" } },

    { h2: "Check your understanding" },
    { quiz: {
      q: "An increase in implied volatility, all else equal:",
      options: [
        "Raises call values and lowers put values",
        "Raises put values and lowers call values",
        "Raises the value of both calls and puts",
        "Has no effect on options that are out of the money"
      ],
      answer: 2,
      explain: "The option holder participates in favourable outcomes and is protected from unfavourable ones, so wider dispersion helps both calls and puts. OTM options are proportionally the *most* sensitive to vol — their entire value is time value."
    }},
    { quiz: {
      q: "With S = $100, K = $100, r = 0 and T = 6 months, the call trades at $8.00. By put-call parity the put should trade at approximately:",
      options: ["$0", "$4.00", "$8.00", "$16.00"],
      answer: 2,
      explain: "With r = 0, parity gives C − P = S − K = 0, so the ATM put must equal the ATM call: $8.00. Any material deviation is an arbitrage — or a data problem your validation should catch."
    }},
    { quiz: {
      q: "Which statement about implied volatility is correct?",
      options: [
        "It is measured from historical returns of the underlying",
        "It is the volatility that makes a pricing model match the observed option price — the market's forward-looking price of uncertainty",
        "It is set by the exchange each morning",
        "It is the same for all strikes on the same underlying"
      ],
      answer: 1,
      explain: "IV is backed out of market prices, making it forward-looking (unlike historical vol). It differs by strike and expiry — that structure is the volatility surface of Session 6. Exchanges publish settlement vol surfaces for margining, but the underlying quantity is market-determined."
    }},
    { quiz: {
      q: "A member holds a large short put position plus an equally sized short position in the underlying future. Your risk system should treat this as economically closest to:",
      options: [
        "A hedged, low-risk package",
        "A short call — capped gain, open-ended loss if the market rallies",
        "A long call",
        "A calendar spread"
      ],
      answer: 1,
      explain: "By put-call parity, short put + short forward = short call. The package has unlimited loss on the upside. Risk and margin systems must aggregate to the economic exposure, not the instrument labels — members under stress have historically disguised directional risk in synthetic packages."
    }},
    { quiz: {
      q: "Why does systematically selling index options tend to show steady profits for years and then a sudden large loss?",
      options: [
        "Because option sellers are usually unhedged",
        "Because implied vol typically trades above realised vol (a risk premium), so sellers harvest small gains until a tail event realises the risk they were being paid to carry",
        "Because exchanges cap the profits of option sellers",
        "Because theta is negative for option sellers"
      ],
      answer: 1,
      explain: "The volatility risk premium means selling options is, on average, profitable — it is compensation for carrying crash risk. The P&L profile (small steady gains, rare huge losses) is exactly the profile that destroys leveraged members and lands on the CCP's default waterfall. Theta is positive, not negative, for sellers."
    }},

    { takeaways: [
      "Five inputs drive option value: spot, strike, time, volatility, rates. Their sensitivities are the Greeks.",
      "Black–Scholes prices by replication; its assumptions fail exactly where risk management matters (jumps, vol moves, illiquidity).",
      "Put-call parity (C − P = S − K·e⁻ʳᵀ) is a model-free arbitrage relation — use it to validate marks and to see through synthetic packaging.",
      "Implied volatility is the market's forward-looking price of uncertainty and the natural quoting unit for options.",
      "The volatility risk premium makes short-vol strategies look reliably profitable — until the tail event. That P&L shape is a core clearing-risk concern."
    ]}
  ]
});
