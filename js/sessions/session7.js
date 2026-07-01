/* Session 7 — Margining options at a CCP */
COURSE.sessions.push({
  id: "s7",
  num: 7,
  tag: "Clearing risk",
  title: "Margining options: SPAN, VaR-based models and their failure modes",
  desc: "How initial and variation margin work for options, scenario-based vs VaR-based margin, offsets, add-ons, and the procyclicality dilemma.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Distinguish variation margin from initial margin for option positions (including premium-style vs futures-style)",
      "Explain how SPAN-style scanning and VaR/expected-shortfall models margin an options portfolio",
      "Identify the key calibration choices: scan ranges, lookback, confidence level, margin period of risk",
      "Recognise the add-ons that scenario/VaR cores miss: liquidity, concentration, wrong-way risk"
    ]},

    { h2: "The two margins, and how options complicate both" },
    { html: "<p>The clearing risk machine rests on two flows:</p><ul><li><strong>Variation margin (VM):</strong> daily (and intraday) settlement of mark-to-market moves. It stops losses accumulating unrealised. For options, VM depends on how the product is styled:<ul><li><strong>Premium-style</strong> (most equity/index options): the buyer pays the full premium up front; subsequent value changes flow through margin requirements rather than daily cash VM in the futures sense.</li><li><strong>Futures-style</strong> (many options on futures): premium is not paid up front; the position is marked and cash-settled daily exactly like a future.</li></ul></li><li><strong>Initial margin (IM):</strong> collateral held against the <em>potential future</em> loss on a defaulted portfolio over the close-out horizon (the <strong>margin period of risk</strong>, typically 1–2 days for exchange-traded products), at a high confidence level (99%+ under EMIR; many CCPs target 99.5–99.7%).</li></ul><p>Options break the simple versions of both. Their P&L is non-linear, so IM cannot be a flat percentage of notional; and their value depends on vol, so both marks and margin need a validated surface (Session 6).</p>" },

    { h2: "Scenario-based margin: the SPAN lineage" },
    { html: "<p>The classic answer — CME's SPAN (1988) and its descendants — is <strong>scenario scanning</strong>:</p><ul><li>Define a <strong>price scan range</strong> (the largest spot move IM should cover) and a <strong>volatility scan range</strong>.</li><li>Build a grid of paired scenarios: spot at fractions of the scan range up and down, each with vol up and vol down (the classic implementation uses 16 scenarios, including two <em>extreme</em> moves — roughly double the scan range — charged at ~35% weight to cover deep OTM short options cheaply pinned near zero by the standard scan).</li><li><strong>Fully revalue</strong> the portfolio in every scenario; IM = the worst scenario loss, plus inter-month and inter-commodity spread charges/credits, minus recognised offsets.</li></ul>" },
    { widget: "margin-scanner" },
    { html: "<p>Strengths: transparent, replicable by members, naturally handles non-linearity via full revaluation. Weaknesses: a coarse grid can miss the worst point <em>between</em> scenarios; fixed scan ranges need active recalibration; correlations across products are handled by blunt spread credits. Newer implementations (e.g. SPAN 2) blend the scanning framework with VaR-style features, and many major CCPs have moved to full portfolio VaR.</p>" },

    { h2: "VaR / expected-shortfall margin" },
    { html: "<p>The modern alternative: simulate thousands of joint scenarios for all risk factors — spot <em>and the vol surface</em> — usually by filtered historical simulation over a long lookback that includes stressed periods, then set IM at a tail quantile (VaR) or tail average (expected shortfall) of the full-revaluation P&L distribution.</p><ul><li><strong>Pros:</strong> captures diversification and non-linearity coherently; portfolio-level; adapts to current volatility (via filtering/scaling); handles vol-surface risk factor by factor.</li><li><strong>Cons:</strong> less transparent to members; sensitive to lookback and scaling choices; adaptivity is the seed of procyclicality (below).</li></ul><p>The CRO-level calibration choices, whichever architecture: <strong>confidence level</strong>, <strong>margin period of risk</strong>, <strong>lookback window and stress-period inclusion</strong>, <strong>anti-procyclicality tools</strong> (buffers, floors, stressed-VaR blends), and <strong>which portfolio offsets are recognised</strong>. These five choices, not the engine brand, determine whether margin holds up.</p>" },
    { callout: { kind: "key", html: "<p>For options portfolios, whatever the engine, the binding requirement is the same: <strong>joint spot-and-vol shocks with full revaluation</strong>. A model that shocks price but not vol, or approximates with Greeks at tail shocks, will systematically under-margin short-option books — the exact books most likely to default.</p>" } },

    { h2: "What the core model misses: add-ons" },
    { html: "<p>Scenario and VaR cores answer 'what could this portfolio lose in a normal-to-bad market over the close-out period?' Three things they structurally miss, handled with add-ons:</p><ul><li><strong>Liquidity/concentration add-on:</strong> IM assumes close-out at market prices within the margin period of risk. A position that is large relative to daily market volume — very common in single-name or far-OTM options, where open interest is thin — will move the market against the CCP during liquidation. Add-ons scale margin up with position size relative to market depth.</li><li><strong>Wrong-way risk add-on:</strong> exposures correlated with the member's own credit (a bank clearing puts on its own sector; a power utility short power-price calls). The scenario that blows up the portfolio is the scenario in which the member defaults.</li><li><strong>Expiry/settlement add-ons:</strong> pin risk, physical-delivery exposures and assignment uncertainty around expiries (Session 3).</li></ul>" },
    { callout: { kind: "cro", html: "<p>Nasdaq Clearing, 2018, is the canonical case study to know cold: a single individual member ran a large short position on the Nordic–German power spread; the spread moved ~17× its normal daily change, IM was breached, the auction of the portfolio drew poor participation, and €114m of the mutualised default fund was consumed. Every theme of this session is in that story: scan-range calibration to thin markets, concentration relative to market depth, auction liquidity, and membership standards. Be ready to discuss what you would have done differently — most answers involve concentration add-ons and stricter membership criteria, not just 'more margin'.</p>" } },

    { h2: "The procyclicality dilemma" },
    { html: "<p>Risk-sensitive margin is procyclical by construction: volatility spikes → models demand more IM → members must find liquidity precisely when funding markets seize → forced deleveraging amplifies the volatility. March 2020 made this systemic: global IM at CCPs rose by roughly 40% in weeks, contributing to the 'dash for cash'.</p><p>The CRO's tools: <strong>margin floors</strong> (don't let calm markets compress IM too far), <strong>buffers</strong> released in stress, <strong>stressed lookbacks</strong> permanently included in calibration, and <strong>speed limits</strong> on margin increases. The honest trade-off: less procyclicality means more margin in calm times. Someone always pays; the design question is when.</p>" },

    { h2: "Check your understanding" },
    { quiz: {
      q: "Initial margin for an options portfolio should be sized to cover:",
      options: [
        "The current mark-to-market value of the portfolio",
        "The premium the member originally paid or received",
        "The potential loss on closing out the portfolio over the margin period of risk, at a high confidence level, under joint spot and vol shocks",
        "One day's theta"
      ],
      answer: 2,
      explain: "IM is forward-looking close-out protection, distinct from VM (which settles losses already incurred). For options the close-out scenarios must shock volatility as well as price, with full revaluation — otherwise short-option books are systematically under-margined."
    }},
    { quiz: {
      q: "Why does classic SPAN include two 'extreme' scenarios (roughly double the scan range) charged at about 35% weight?",
      options: [
        "To margin long options more heavily",
        "Because deep OTM short options can show almost no loss within the standard scan range, yet catastrophic loss just beyond it — the extreme scenarios put a partial charge on that tail",
        "To account for interest-rate risk",
        "To compensate for weekend time decay"
      ],
      answer: 1,
      explain: "A short 20%-OTM put barely moves under a ±8% scan and would be margined near zero — while a crash-sized move would devastate it. The fractional-weight extreme scenarios exist precisely to reach past the scan range into the short-option tail. It is a crude but deliberate tail charge."
    }},
    { quiz: {
      q: "A member's short-put portfolio passes the margin model comfortably, but the position is 12× the average daily volume of those option series. The margin element designed for this is:",
      options: [
        "A higher vol scan range for everyone",
        "A concentration/liquidity add-on — close-out of an outsized position will move prices against the CCP beyond what the core model assumes",
        "Reducing the confidence level",
        "Extra variation margin"
      ],
      answer: 1,
      explain: "The core model prices market risk at market depth; it assumes the portfolio can be closed at prevailing prices within the margin period of risk. Positions large relative to market liquidity break that assumption and need add-ons that scale with size-vs-depth. This was a central lesson of the 2018 Nasdaq default."
    }},
    { quiz: {
      q: "The essential tension in anti-procyclicality (APC) design is:",
      options: [
        "Floors and buffers make margin less risk-sensitive, so members carry higher margin in calm markets in exchange for smaller, slower increases in stress",
        "APC tools increase CCP profits",
        "APC tools only work for futures, not options",
        "There is no tension — APC is costless"
      ],
      answer: 0,
      explain: "Pure risk-sensitivity means cheap margin in calm and violent calls in crisis — a liquidity shock amplifier, as March 2020 showed. Dampening that cycle necessarily means over-margining relative to model risk in quiet times. The design question is who bears the cost and when, and it is a board-level policy choice, not a technical detail."
    }},
    { quiz: {
      q: "A member portfolio shows: short 2,000 index puts 10% OTM, short 2,000 index calls 10% OTM (a huge short strangle), delta ≈ 0. Under a well-designed options margin regime this portfolio should attract:",
      options: [
        "Minimal IM — it is delta-neutral and earns theta",
        "IM equal to the net premium received",
        "Substantial IM — full revaluation under joint spot/vol scans shows large losses in the spot-down/vol-up and spot-up scenarios; delta-neutrality is irrelevant to the tail",
        "No IM, but daily VM"
      ],
      answer: 2,
      explain: "This is the archetypal short-vol book: quiet P&L, flat delta, and severe convex losses on any large move plus a direct vol-spike loss. Scenario/VaR engines with joint spot-vol shocks price this correctly; any margin logic keyed to delta or premium would not. If your margin model would answer 'minimal', the model — not the portfolio — is the risk."
    }},

    { takeaways: [
      "VM settles today's losses (premium-style vs futures-style options differ mechanically); IM covers potential close-out losses at high confidence over the margin period of risk.",
      "Options IM requires full revaluation under joint spot AND vol scenarios — SPAN-style grids and VaR/ES simulations are two architectures for the same requirement.",
      "The five decisive calibrations: confidence level, margin period of risk, lookback/stress inclusion, APC tools, recognised offsets.",
      "Core models assume close-out at market depth: concentration, wrong-way and expiry risks need explicit add-ons (Nasdaq 2018 is the case study).",
      "Risk-sensitive margin is inherently procyclical; floors, buffers and stressed calibration trade calm-time cost for crisis-time stability — a board-level choice."
    ]}
  ]
});
