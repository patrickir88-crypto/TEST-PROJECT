# Options Derivatives for the Clearing House CRO

An interactive, self-paced learning course covering options derivatives from first
principles through to the risks that matter at the top of a CCP risk function —
built as eight ~20-minute micro-learning sessions with live models, visuals and
self-check quizzes.

## Getting started

No installation, build step or server required. Just open the course in a browser:

```
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

(Everything runs locally in the browser — no data leaves your machine. Progress is
saved in the browser's local storage.)

## Use it as a mobile app

The course is a Progressive Web App (PWA). When hosted over HTTPS (a GitHub
Actions workflow in `.github/workflows/deploy-pages.yml` deploys it to GitHub
Pages automatically), you can install it on a phone:

- **iPhone**: open the site in Safari → Share button → **Add to Home Screen**
- **Android**: open the site in Chrome → menu (⋮) → **Add to Home screen** / **Install app**

Once installed it launches full-screen from its own icon and works fully
offline — the service worker (`sw.js`) precaches the entire course.

## The curriculum

| # | Session (~20 min each) | Focus |
|---|------------------------|-------|
| 1 | Option fundamentals: payoffs, premium and moneyness | Calls/puts, the four basic positions, intrinsic vs time value, why short options deserve respect |
| 2 | What drives an option's price | The five pricing inputs, Black–Scholes intuition, put-call parity, implied volatility |
| 3 | Delta and gamma | Hedge ratios, why delta hedging is never enough, expiry gamma and pin risk |
| 4 | Theta, vega and rho | Decay as the rent for convexity, vol shocks as the dominant hidden risk, vanna/volga/charm |
| 5 | Valuing an options portfolio | Aggregating Greeks, standard structures, Taylor vs full revaluation, scenario grids |
| 6 | The volatility surface | Smile/skew, term structure, sticky strike vs sticky delta, surface construction as model risk |
| 7 | Margining options at a CCP | IM vs VM, SPAN-style scanning vs VaR models, add-ons, the procyclicality dilemma |
| 8 | The CRO agenda | Default waterfall, auctioning defaulted options books, Cover 2 and reverse stress, wrong-way risk, a day-one question set |

Each session contains:

- **Short concept explanations** written for a senior risk audience
- **Interactive widgets** — a live Black–Scholes pricer, payoff builder, Greeks
  explorers, a portfolio builder with aggregated Greeks, a spot×vol scenario P&L
  heatmap, a volatility smile explorer, and a SPAN-style margin scanner
- **"CRO lens" callouts** connecting each concept to clearing house risk management
- **Check-yourself quizzes** with detailed explanations for every answer
- **Key takeaways** to close each session

## Project structure

```
index.html            App shell
css/style.css         Styling
js/bs.js              Black–Scholes pricing + Greeks engine
js/charts.js          Canvas line charts and UI control helpers
js/widgets.js         The interactive learning widgets
js/app.js             Course shell: navigation, quiz engine, progress tracking
js/sessions/*.js      One file per session's content
```

All maths (pricing, Greeks, scenario revaluation) is computed live in
`js/bs.js` — the charts are real model output, not illustrations.

## Disclaimer

This course is an educational aid. Simplified model portfolios and stylised
margin calculations are used for intuition-building; they are not a substitute
for production margin models or regulatory guidance (PFMI, EMIR, CFTC part 39).
