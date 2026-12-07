# Synthetic Market — Gather-style demo UI

Top-down Mandalay map prototype (Gather Town–inspired) with hard-coded demo data.

## Run

```bash
cd C:\Users\Surface\SyntheticMarket\web
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

## What to try

1. Press **Play** (or scrub Day 1–30).
2. Jump to a **Power cut** day — generator shops pulse and crowd.
3. Jump to **Payday** — premium / bubble visits rise.
4. Jump to days **26–29** — wallets thin, tea shops / home win.
5. Click a **gold** Tier-2 agent → Interview drawer.
6. Click **Chan Aye Bubble Lab** (your shop) to inspect visits.

## Demo data

- `src/demo/shops.ts` — 8 places with round Mandalay prices
- `src/demo/agents.ts` — 30 agents (8 Tier-2 interviewable)
- `src/demo/timeline.ts` — 30-day story beats

## Art credits

Map grass / dirt / walls / roofs / trees from **Kenney RPG pack** (CC0 / public domain).  
https://kenney.nl — files under `public/assets/tiles/` (+ `KENNEY_LICENSE.txt`).
