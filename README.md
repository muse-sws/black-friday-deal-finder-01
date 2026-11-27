[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/muse-sws/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/muse-sws/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Bargain Board — Black Friday Deal Finder

A static deal finder with **41 real Black Friday and Cyber Monday deals**,
each found and checked on **Nov 27, 2026**. Every deal shows the product,
the store, a link to the product at that store, the sale price, the usual
price, the discount, when the price was checked and the source that reported
it — plus an honest verdict on whether the cut is real: **New low**,
**Strong price**, **Routine sale** or **Inflated list price**, with one line
of evidence for the call.

Deals span 10 categories (Tech, TV, Audio, Smart home, Gaming, Kitchen,
Home, Beauty, Fashion, Toys) across 7 stores (Amazon, Best Buy, Target,
Walmart, Kohl's, Macy's, Sephora). The board has a search box, filters by
category, store and minimum discount, and sorting by biggest discount,
biggest saving, lowest price or best verdict — and a detail page for every
deal. It works on a desktop and on a phone, and loads nothing over the
network: every file it runs, styles or shows is under `app/`.

## Run it

Serve `app/` with any static server, for example:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080.

## Layout

- `app/index.html` — the page shell
- `app/style.css` — all of the board's styling
- `app/data.js` — the 41 checked deals, with store, price, check time, source and verdict
- `app/views.js` — deal cards, the grid, the stats bar, the controls and the detail page
- `app/main.js` — filter state, sorting, routing and rendering
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json`
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `research-notes.md` — the research behind every deal: sources, dates, conflicting prices and what was left out

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT License — see `LICENSE`.
