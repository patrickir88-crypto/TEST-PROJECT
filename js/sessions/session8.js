/* Session 8 — The CCP CRO agenda for options */
COURSE.sessions.push({
  id: "s8",
  num: 8,
  tag: "Clearing risk",
  title: "The CRO agenda: default management, the waterfall and stress testing options books",
  desc: "What is distinct about clearing options when a member defaults: auctions, hedging the gap, the waterfall, stress testing and the questions to own on day one.",
  minutes: 20,
  blocks: [
    { objectives: [
      "Walk the default waterfall and explain each layer's purpose and incentives",
      "Explain why defaulted options portfolios are harder to close out than futures (auctions, hedging, wing liquidity)",
      "Design the outline of a stress-testing framework for cleared options (Cover 2, reverse stress, liquidity stress)",
      "Arrive with a CRO question set: model governance, concentration, procyclicality, member credit"
    ]},

    { h2: "The default waterfall" },
    { html: "<p>When a member defaults, losses are absorbed in a strict sequence — each layer with a distinct incentive purpose:</p>" },
    { html: "<table class='data'><tr><th>Layer</th><th>Whose money</th><th>Incentive function</th></tr><tr><td>1. Defaulter's initial margin</td><td>Defaulter</td><td>Defaulter pays first — the polluter-pays core of clearing</td></tr><tr><td>2. Defaulter's default fund contribution</td><td>Defaulter</td><td>Extends defaulter-pays beyond margin</td></tr><tr><td>3. CCP skin-in-the-game</td><td>CCP's own capital</td><td>Aligns the CCP's incentives with prudent margin — the CRO's models stand between the CCP and its own capital</td></tr><tr><td>4. Mutualised default fund</td><td>Surviving members</td><td>Mutualisation — survivors' incentive to police membership standards and support default management</td></tr><tr><td>5. Recovery tools (assessments, VM gains haircutting…)</td><td>Survivors / users</td><td>Last-resort loss allocation before resolution</td></tr></table>" },
    { html: "<p>Sizing convention: IM covers each member at high confidence on its own; the prefunded waterfall (default fund) is sized to <strong>Cover 2</strong> — the simultaneous default of the two members (with affiliates) producing the largest stress losses over IM, under extreme-but-plausible scenarios. Options books matter disproportionately here because their <em>stress-loss-over-margin</em> is what the default fund is sized on, and short-option convexity is exactly what makes stress losses exceed margin.</p>" },

    { h2: "Why defaulted options books are the hard case" },
    { html: "<p>A defaulted futures portfolio is unpleasant; a defaulted options portfolio is a different animal:</p><ul><li><strong>Immediate task is hedging, not selling.</strong> The default team must first neutralise the book's delta and vega with liquid instruments (futures, ATM options) to stop the bleeding, then run an <strong>auction</strong> of the hedged package to surviving members. Options books need option-literate bidders — a thinner set than for futures.</li><li><strong>The wings won't bid.</strong> The deep OTM short positions that drove the default trade by appointment in calm markets and not at all in stress. Auction pricing concessions on the wings are a real, budgetable cost — some CCPs capture it as a liquidity add-on in IM.</li><li><strong>The Greeks are unstable during close-out.</strong> Over a multi-day auction timeline, gamma and vanna keep moving the book's exposures; the margin period of risk assumption is being tested live.</li><li><strong>Auction incentives matter.</strong> Members' default-fund contributions can be 'juniorised' against poor bids to sharpen auction participation; a failed auction pushes the CCP toward forced allocation or tear-ups — recovery-plan territory.</li></ul>" },
    { callout: { kind: "example", html: "<p>Timeline sketch of an options default: <strong>T0</strong> declare default, port or freeze client positions, apply defaulter's IM. <strong>T0+hours</strong> macro-hedge delta/vega with index futures and liquid ATM options. <strong>T0+1–3d</strong> package the book (often split by underlying/expiry), run auctions with juniorisation incentives. <strong>T0+n</strong> settle, attribute losses down the waterfall. The margin period of risk assumed in IM is implicitly a bet on this whole timeline going to plan.</p>" } },

    { h2: "Stress testing an options clearing service" },
    { html: "<p>Margin covers the tail the model can see; stress testing interrogates everything beyond it. A credible framework for options books has four pillars:</p><ul><li><strong>Historical + hypothetical scenarios:</strong> 1987 (−20% day, skew born), 2008, Volmageddon 2018 (vol doubling in a day), March 2020 (vol 80+, margin calls system-wide), plus hypotheticals: gap moves <em>beyond</em> scan ranges, vol term-structure inversion, skew explosion, correlation breakdown between products with margin offsets.</li><li><strong>Cover-2 credit stress:</strong> daily computation of stress-loss-over-IM per member; identifies default-fund adequacy and the concentration league table.</li><li><strong>Reverse stress tests:</strong> start from 'the default fund is exhausted' and search for the member-portfolio-plus-scenario combinations that get there. For options, the answer is almost always <em>concentrated short convexity + gap move + failed auction</em> — knowing which members currently hold that shape is the point.</li><li><strong>Liquidity stress:</strong> a member default is also a liquidity event — the CCP must keep paying VM to survivors while the defaulter's collateral is still being liquidated. Non-cash collateral haircuts, repo capacity and committed lines get tested here, not in the market-risk stress.</li></ul>" },
    { callout: { kind: "key", html: "<p>The single most option-specific stress insight: <strong>losses over margin are convex in the scenario size</strong>. For a linear futures book, a move 2× the scan range costs roughly 2× margin. For a short-gamma options book it can cost 5–10×. That convexity is why options books dominate Cover-2 calculations even when their margin looks modest — and why 'margin coverage ratios look fine' is not, by itself, comfort.</p>" } },

    { h2: "Wrong-way risk, concentration and membership" },
    { html: "<ul><li><strong>Wrong-way risk:</strong> flag exposures where portfolio loss and member creditworthiness are driven by the same factor — a dealer short puts on its home market, a commodity producer short calls on its own commodity (profitable as a hedge story, lethal as a clearing exposure — the 2022 European energy margin crisis rhymed with this), or collateral correlated with the member (own-name or own-sector securities).</li><li><strong>Concentration:</strong> measure positions against <em>stressed</em> market depth, not average volume; set hard limits, not just add-ons, where auction capacity would be overwhelmed. Ask: if this member defaulted today, who realistically bids for this book?</li><li><strong>Membership standards:</strong> margin models assume defaults are rare and idiosyncratic. Direct members whose capital is small relative to the convexity they can write (the Nasdaq 2018 individual-member lesson) undermine that assumption before any model runs. Financial-resource requirements should scale with the riskiness of what a member is permitted to clear.</li></ul>" },
    { callout: { kind: "cro", html: "<p>A day-one question set for a clearing house CRO inheriting an options service:<br><strong>Models:</strong> Do margin scenarios shock vol jointly with spot, with full revaluation? What would IM have been through 2008/2018/2020 — backtested, not asserted? How are wing vols extrapolated and marks governed?<br><strong>Tails:</strong> Which two members drive Cover 2, and what do their books lose at 2× the scan range? What does reverse stress say exhausts the fund?<br><strong>Close-out:</strong> When was the last live options default auction or fire drill? Who are the credible bidders for the wings?<br><strong>Policy:</strong> Where are we on the procyclicality-vs-cost frontier, and who decided? What concentration limits are hard limits?<br><strong>People:</strong> Does the default management team have options traders on call, and has the auction playbook been tested against an options book rather than a futures book?</p>" } },

    { h2: "Check your understanding" },
    { quiz: {
      q: "In the default waterfall, CCP 'skin-in-the-game' sits after the defaulter's resources and before the mutualised default fund primarily to:",
      options: [
        "Maximise CCP profitability",
        "Align the CCP's incentives — its own capital absorbs losses before survivors' money, so the CCP has a direct stake in prudent margining and default management",
        "Satisfy accounting rules",
        "Pay for auction administration"
      ],
      answer: 1,
      explain: "Skin-in-the-game is deliberately positioned so the CCP loses its own money before mutualising losses. For the CRO this is personal: the margin models and default procedures you sign off stand directly between market events and the CCP's capital, then between events and your members' capital."
    }},
    { quiz: {
      q: "The first substantive action on a defaulted options portfolio is typically to:",
      options: [
        "Auction it immediately, unhedged",
        "Hold it and wait for markets to normalise",
        "Hedge the major exposures (delta, then vega) with liquid instruments to stabilise the book, then auction the hedged package",
        "Tear up all contracts"
      ],
      answer: 2,
      explain: "An unhedged options book bleeds with every market move during the auction timeline; an unhedged auction also forces bidders to price that uncertainty into brutal concessions. Macro-hedging first (futures for delta, liquid ATM options for vega) stabilises the package and improves auction outcomes. Holding and hoping is how close-out losses exceed the margin period of risk assumptions."
    }},
    { quiz: {
      q: "Why do options portfolios tend to dominate Cover-2 default-fund calculations even when their IM looks modest?",
      options: [
        "Options have larger notionals than futures",
        "Stress-loss-over-margin is what sizes the fund, and short-option convexity makes losses grow non-linearly beyond the margin scan — a 2× scenario can produce 5–10× the loss, unlike a linear futures book",
        "Regulators double-count options exposures",
        "Options margin is calculated weekly rather than daily"
      ],
      answer: 1,
      explain: "The default fund covers precisely the region beyond IM. Linear books scale losses roughly linearly past the scan range; short-gamma books accelerate. So the ranking of members by stress-loss-over-IM is typically led by concentrated short-convexity books — the key output of daily credit stress testing."
    }},
    { quiz: {
      q: "A power producer clears a large short position in power-price call options as a 'hedge of future production'. The wrong-way risk is:",
      options: [
        "There is none — it is a legitimate commercial hedge",
        "Power prices falling would hurt both the position and the member",
        "The scenario that produces the position's largest losses (a power price spike, e.g. supply crisis) may simultaneously impair the member's finances and liquidity — losses and default probability arrive together, as the 2022 European energy crisis demonstrated",
        "The CCP cannot value power options"
      ],
      answer: 2,
      explain: "Commercially sensible hedges can still be clearing-toxic: margin calls on the short calls arrive precisely during the price spike that strains the member's cash position (production revenue arrives later; margin is due now). Wrong-way analysis asks whether the portfolio's worst scenario and the member's worst scenario are the same scenario."
    }},
    { quiz: {
      q: "A reverse stress test on your options clearing service is best described as:",
      options: [
        "Running historical scenarios backwards in time",
        "Testing the margin model at lower confidence levels",
        "Starting from the outcome — prefunded resources exhausted — and searching for the combinations of member portfolios, market scenarios and close-out failures that produce it, then checking how plausible and how monitored those combinations are",
        "Stressing only long option positions"
      ],
      answer: 2,
      explain: "Forward stress asks 'what do our scenarios cost?'; reverse stress asks 'what would it take to break us?'. For options clearing the answer generally involves concentrated short convexity, a gap move beyond scan ranges, and a failed auction — so the practical value is identifying which current members and books put you nearest to that combination."
    }},

    { takeaways: [
      "The waterfall is an incentive machine: defaulter pays, then CCP capital, then mutualisation — and the CRO's models guard every layer.",
      "Defaulted options books demand hedge-then-auction close-out; wing illiquidity and unstable Greeks make the margin period of risk a live bet, not a parameter.",
      "Default funds are sized on stress-loss-over-IM (Cover 2); short-option convexity makes options books dominate that metric even at modest margin.",
      "Reverse stress for options clearing converges on the same nightmare: concentrated short convexity + gap move + failed auction. Manage toward making that combination impossible, or at least visible.",
      "Wrong-way risk, concentration-vs-stressed-depth, and membership standards are the controls that operate before any margin model runs.",
      "Day one: demand backtests of options IM through 2008/2018/2020, the Cover-2 league table, the wing-marking governance, and evidence the default playbook has been drilled on an options book."
    ]}
  ]
});
