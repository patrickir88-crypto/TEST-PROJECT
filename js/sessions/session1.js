/* Session 1 — Options fundamentals */
COURSE.sessions.push({
  id: "s1",
  num: 1,
  tag: "Foundations",
  title: "Option fundamentals: payoffs, premium and moneyness",
  desc: "Calls, puts, long and short positions, intrinsic vs time value — and why short options deserve a risk manager's respect.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Define calls and puts and read any payoff diagram at a glance",
      "Distinguish the four basic positions (long/short call, long/short put) and their risk asymmetries",
      "Decompose an option's price into intrinsic value and time value",
      "Explain moneyness (ITM / ATM / OTM) and why it drives risk behaviour"
    ]},

    { h2: "What an option actually is" },
    { html: "<p>An option is a contract that gives its buyer the <strong>right, but not the obligation</strong>, to trade an underlying asset at a fixed price (the <strong>strike, K</strong>) on or before a fixed date (the <strong>expiry</strong>).</p><ul><li>A <strong>call</strong> is the right to <strong>buy</strong> the underlying at K.</li><li>A <strong>put</strong> is the right to <strong>sell</strong> the underlying at K.</li></ul><p>The buyer pays a <strong>premium</strong> up front for this right. The seller (writer) receives the premium and takes on the <strong>obligation</strong> to deliver if the buyer exercises. That single word — obligation — is where most of the risk in options markets lives.</p>" },
    { html: "<p>Two exercise styles matter in practice: <strong>European</strong> options can be exercised only at expiry; <strong>American</strong> options at any time up to expiry. Most index options are European; most single-stock and many futures options are American. For risk intuition the difference is second-order — the payoff shapes and Greeks below apply to both.</p>" },

    { callout: { kind: "key", html: "<p>Because the buyer will only ever exercise when it is profitable to do so, an option's payoff is <strong>asymmetric</strong>. Asymmetry is the defining feature of options — it is why they cannot be risk-managed like futures, and why linear (delta-only) measures are never sufficient.</p>" } },

    { h2: "The four basic positions" },
    { html: "<p>Every options book, however complex, decomposes into four building blocks:</p>" },
    { html: "<table class='data'><tr><th>Position</th><th>View</th><th>Max gain</th><th>Max loss</th></tr><tr><td>Long call</td><td>Bullish</td><td>Unlimited</td><td>Premium paid</td></tr><tr><td>Short call</td><td>Neutral / bearish</td><td>Premium received</td><td><strong>Unlimited</strong></td></tr><tr><td>Long put</td><td>Bearish</td><td>K − premium (spot → 0)</td><td>Premium paid</td></tr><tr><td>Short put</td><td>Neutral / bullish</td><td>Premium received</td><td>K − premium (spot → 0)</td></tr></table>" },
    { widget: "payoff-builder" },

    { callout: { kind: "cro", html: "<p>From a clearing house seat, the members who worry you are the <strong>net sellers of options</strong>: they hold positions with capped upside and open-ended downside, they tend to look profitable in calm markets (steady premium income), and their losses arrive suddenly and in clusters. Several famous member defaults — including the 2018 Nasdaq Clearing power-market default — were leveraged short-option or short-volatility books.</p>" } },

    { h2: "Intrinsic value, time value and moneyness" },
    { html: "<p>Before expiry an option trades for more than its immediate exercise value. We split the premium into:</p><ul><li><strong>Intrinsic value</strong> — what the option would pay if exercised right now: <code>max(S−K, 0)</code> for a call, <code>max(K−S, 0)</code> for a put.</li><li><strong>Time value</strong> — everything above intrinsic. It is the market price of the <em>optionality</em>: the chance that the underlying moves favourably before expiry.</li></ul>" },
    { html: "<p><strong>Moneyness</strong> describes where spot sits relative to the strike:</p><ul><li><strong>In the money (ITM)</strong> — the option has intrinsic value (call: S &gt; K; put: S &lt; K).</li><li><strong>At the money (ATM)</strong> — S ≈ K. Time value, gamma and vega are all at their maximum here.</li><li><strong>Out of the money (OTM)</strong> — no intrinsic value; the price is pure time value.</li></ul>" },
    { widget: "value-decomposition" },

    { callout: { kind: "example", html: "<p>Spot = $104, call strike = $100, call price = $7.20. Intrinsic value = $4.00; time value = $3.20. If the same call cost $7.20 with spot at $96, the entire $7.20 would be time value — the market pricing the possibility of a rally through $100.</p>" } },

    { h2: "Check your understanding" },
    { quiz: {
      q: "You sell a call with strike $100 and collect a $5 premium. At expiry the underlying trades at $130. Your P&L per contract is:",
      options: [
        "+$5 — you keep the premium",
        "−$25 — you pay out $30 of intrinsic value against $5 of premium received",
        "−$30 — you owe the full intrinsic value",
        "$0 — the position is hedged by the premium"
      ],
      answer: 1,
      explain: "The short call pays out max(130 − 100, 0) = $30 at expiry. Net of the $5 premium collected, the loss is $25. Note the asymmetry: your best case was +$5, and had spot gone to $200 the loss would have been $95 — this unbounded left tail is why short calls attract the highest margin."
    }},
    { quiz: {
      q: "A put with strike $90 trades at $6.50 while the underlying is at $85. Its time value is:",
      options: ["$6.50", "$5.00", "$1.50", "Zero — the option is in the money"],
      answer: 2,
      explain: "Intrinsic value = max(90 − 85, 0) = $5.00. Time value = price − intrinsic = $6.50 − $5.00 = $1.50. ITM options still carry time value; it just shrinks as they go deeper in the money."
    }},
    { quiz: {
      q: "Which position has strictly limited loss?",
      options: [
        "Short put",
        "Short call",
        "Long call",
        "A short straddle (short call + short put at the same strike)"
      ],
      answer: 2,
      explain: "A long option can never lose more than the premium paid. Every short-option position has losses that far exceed the premium collected — bounded only by the underlying falling to zero (short put) or unbounded (short call)."
    }},
    { quiz: {
      q: "Where is an option's time value greatest, holding everything else constant?",
      options: [
        "Deep in the money — the option is most valuable there",
        "At the money — the outcome is most uncertain there",
        "Deep out of the money — there is most room to gain",
        "Time value is constant across strikes"
      ],
      answer: 1,
      explain: "Time value peaks ATM, where it is genuinely unclear whether the option will finish ITM or worthless. Deep ITM options behave almost like the underlying (little optionality left to pay for); deep OTM options are nearly worthless. This same ATM peak reappears in Session 3 and 4 as the gamma and vega peaks."
    }},
    { quiz: {
      q: "As a clearing house CRO, why do short-option positions demand disproportionate attention relative to their market value?",
      options: [
        "They are illiquid and hard to close out",
        "Their mark-to-market value is always negative",
        "They combine capped upside with open-ended downside, and losses tend to arrive suddenly in stressed markets — exactly when a member is most likely to default",
        "Exchanges do not publish prices for short positions"
      ],
      answer: 2,
      explain: "A short-option book earns small steady premiums in calm markets and can post enormous losses in a single stressed session — the classic 'picking up pennies in front of a steamroller' profile. The loss event and the default event are correlated, which is what makes the exposure a clearing risk rather than just a trading risk."
    }},

    { takeaways: [
      "Calls = right to buy at K; puts = right to sell at K. Buyers pay premium and hold rights; sellers collect premium and carry obligations.",
      "Option payoffs are asymmetric: long positions risk only the premium, short positions face losses many multiples of it.",
      "Price = intrinsic value + time value. Time value peaks at the money and decays to zero at expiry.",
      "Moneyness (ITM / ATM / OTM) is the primary driver of how an option behaves — ATM options carry the most optionality and the most risk sensitivity.",
      "For a CCP, concentrated short-option books are the canonical dangerous exposure: profitable in calm, catastrophic in stress."
    ]}
  ]
});
