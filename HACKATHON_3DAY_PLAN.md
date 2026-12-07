# Synthetic Market — 3-Day Hackathon Plan (simple version)

> **Goal:** one beautiful, honest, working demo: a **living map around the University of Medicine, Mandalay** where simulated customers live day by day, and you can **hover any person and see their situation live**.
> **Time:** 3 days · **Focus:** UI design + presentation · **Pages:** 2 · **Budget:** $0
> This replaces the 6-week timeline in `SYNTHETIC_MARKET_MVP_PLAN.md` (Section 12) for the hackathon only. The rest of that plan stays as the long-term vision.

---

## 0. What we will show (one sentence)

> "A real service runs **one month before your shop opens**. Here is **Shop A**, a full 30-day run we finished earlier, and here is **Shop B**, a new site we start **live, today, in front of you**."

---

## 1. What changed from the big plan

| Before (big plan) | Now (3-day hackathon) |
|---|---|
| Downtown + university zone | **Only the University of Medicine, Mandalay (UMM) catchment**: 29th–33rd × 71st–76th St, Chanayethazan |
| 12 screens | **2 views**: Map Studio (live) and Report & Follow-up |
| Leaflet + OSM raster tiles | **Our own styled map** drawn from the OSM export (roads, campus, schools, offices). No tile server, so it **works offline** and looks like *our* Mandalay |
| React app + FastAPI + MongoDB + Railway | **One web app on Railway Pro** (static site + tiny API that forwards decisions to the Qwen decision brain in Colab). No database |
| Decision brain live | **Fast brain in the browser** (simple scoring model with hand-set weights). The trained decision brain is shown as "the next step / the brain we are training" |
| Field-checked cafés | **8 demo shops (made up)**, clearly labelled as demo. Real field walk comes after the hackathon |
| 5-step wizard | **"＋ New shop" drawer**: click the map, fill 5 fields, run |

---

## 2. The two views

### View 1 — Map Studio (the star of the demo, ~80% of effort)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ ◈ Synthetic Market   [ Shop A · 30-day run ✓ ] [ Shop B · Day 1 ▶ LIVE ]  │
│                                                   မြန်မာ | EN   ＋ New shop │
├───────────────────────────────────────────────────┬───────────────────────┤
│                                                   │ DAY 12 / 30  ☀ 14:30  │
│        (styled map: roads, campus, shops)         │ ⚡ Power cut 18–21     │
│                                                   │ 💰 Payday  📚 Exams    │
│    ·  ·   🏛 ဆေးတက္ကသိုလ်      ☕ your shop         │───────────────────────│
│  ·    ·  ·  →→→→→→→ ·                            │ TODAY      cups  rev   │
│     🍵    ·   ·    🧋    ·   ·                     │ Your shop   84  294k  │
│   ·    ·      ·  ·       ☕                       │ Gate Latte 112   …    │
│        [hover card appears next to the person]    │ ▁▂▃▅▆▇ 12-day trend    │
│                                                   │───────────────────────│
│                                                   │ 👤 Selected person     │
│ [▶ ⏸] speed 1× 5× 20×   timeline ━━━━●━━━━━ day  │ (pinned card + Ask 💬) │
└───────────────────────────────────────────────────┴───────────────────────┘
```

**Must have**
1. **Styled map** of the UMM area (Section 3).
2. **People (agents) moving** along the real street grid between home, campus/work and shops.
3. **Day clock**: 06:00 → 22:00, then the night fades and the next day starts. Day counter `12 / 30`.
4. **Event chips** for the day: ⚡ power cut, 💰 payday, ☀ hot, 🌧 rain, 📚 exams, 👥 friend invites.
5. **Hover any person → live card** (Section 4). **Click → pin** the card to the right panel and open chat.
6. **Hover any shop → shop card**: price, power, wifi, aircon, seats, today's customers, busy ring.
7. **Right panel**: today's cups and revenue for your shop vs competitors, plus a 30-day mini trend.
8. **Two run tabs**: Shop A (finished run, can scrub the timeline back and forth) and Shop B (live, starts at Day 1).
9. **＋ New shop drawer**: click a spot → name, type, main drink price, power (none / generator / solar), wifi/aircon → **Run**.

**Nice to have** (only if time is left on Day 2 night)
- Word-of-mouth lines (thin green dashed line when a happy customer tells a friend).
- Heat map toggle: "where today's customers came from".
- Night lights: shops with generator/solar keep their lights on during power cuts, the others go dark. **This is the wow moment.**

### View 2 — Report & Follow-up

```
┌──────────────────────────────────────────────────────────────────────┐
│ 🟡 Risky, but fixable         Shop B · 30-day run · 20 repeats       │
│ "Likely profit from month 2 if you add solar and price at 3,000 Ks"  │
├───────────────────────────────┬──────────────────────────────────────┤
│ Month-1 profit range          │ WHAT-IF (instant)                     │
│ ━━━━━━━━[████●████]━━━━━━     │ Price   ──●────── 3,000 Ks           │
│ −380k        median   +120k   │ Power   ( ) none (●) solar ( ) gen    │
│ Break-even 2,300 cups/month   │ → 🟢 +410k … +690k  (+18% cups)       │
│ Expected  1,850 cups/month    │                                      │
├───────────────────────────────┼──────────────────────────────────────┤
│ WHY PEOPLE DIDN'T COME        │ FOLLOW-UP WITH THE OWNER              │
│ Price vs tea shop  41%        │ ✓ Day 0  Report delivered             │
│ Power cut, no seats 28%       │ ○ Week 1 Daily runs + digest          │
│ Too far           19%         │ ○ Week 4 Final advice meeting         │
│ (each bar → see the people)   │ ○ After opening: send real sales →    │
│                               │   we compare & re-tune                │
├───────────────────────────────┴──────────────────────────────────────┤
│ 💬 Ask about your result (owner chat)   📄 Print report   🔍 Evidence │
└──────────────────────────────────────────────────────────────────────┘
```

All numbers here **come from the run**. The sample numbers in the sketch are layout examples only.

**Must have**
1. Traffic light + one Burmese sentence (template).
2. Profit **range** from 20 repeated runs, plus break-even vs expected cups.
3. "Why people didn't come": top 3 reasons. Click a reason → the map highlights those people.
4. What-if: price slider + power choice → re-runs instantly with the fast brain.
5. Follow-up timeline (Section 5).
6. **Evidence box (honest)**: what is real and what is demo (Section 8).

---

## 3. Map design: "built like real Mandalay"

**Look:** warm paper background (reuse `ui.html` colours: `--bg #FAF6F0`, orange `--primary #E88024`), clean grid streets, soft shadows. Not Google, not plain OSM: *our* style.

| Layer | Source | Style |
|---|---|---|
| Background | none (CSS) | warm paper `#F3EEE4` + very light block fill |
| Roads | `umm-map/data/osm.geojson` (731 roads) | primary: thick white with grey edge; residential: thin; service/footway: dotted. Street labels at the edges: **30th, 31st … 73rd, 74th…** (names already in the data) |
| Campus | `study-area.geojson` anchor + OSM university polygon | soft brick-red block, label **ဆေးတက္ကသိုလ် (မန္တလေး)**, gate icon on 30th St |
| Schools, offices | OSM POIs (54) | small grey icons; schools blue. Hide labels except on hover (some names are in Zawgyi; convert to Unicode or hide) |
| Shops | `field-shops.geojson` (8 demo) + user's new shop | **mini building icons** (SVG): café ☕ sign, tea shop kettle, bubble tea cup, bakery. A ring around each shop shows today's busy level. Your shop: bigger, orange, pulsing |
| People | engine | small dots, coloured by state (Section 4). 1 dot = 1 simulated person; ~400 people |
| Night | engine clock | blue overlay after 18:00; during a power cut, unpowered shops' windows go dark |

**How (simple and fast):**
- Keep **Leaflet** for pan/zoom and coordinates, but **turn off the tile layer** and draw roads as styled GeoJSON (already loaded by `map.js`). This keeps it offline.
- Draw people on **one `<canvas>` overlay** that follows the map (`map.latLngToContainerPoint` each frame). Canvas handles hundreds of moving dots smoothly; DOM markers would not.
- **Movement:** Mandalay's streets are a grid, so move people in **L-shaped paths** (first along the street east/west, then north/south). It looks like walking the real blocks without building a full route planner.
- Download Leaflet JS/CSS and the fonts **into the project folder** so the demo runs with no internet.

---

## 4. Agents: hover and see their situation live

### 4.1 Person card (hover = preview, click = pin + chat)

```
┌──────────────────────────────────────────┐
│ 👩‍🎓 Ma Hnin · 21 · medical student         │
│ Lives: 31st St hostel · Allowance, paid 1st│
│──────────────────────────────────────────│
│ 💰 Wallet  9,800 Ks   ▓▓▓░░░░ (day 27)    │
│ 🙂 Mood   tired but ok   ⚡ Energy  low    │
│ Today: ☀ 38°C · ⚡ cut 18–21 · 📚 exam week │
│──────────────────────────────────────────│
│ NOW: walking to Gate Latte (generator)   │
│ Choices today:                            │
│  Gate Latte     ███████ 46%               │
│  Your shop      ███ 18%                   │
│  Tea shop       ████ 24%                  │
│  Stay home      ██ 12%                    │
│ Why: "needs light + wifi to study; your   │
│       shop has no power backup"           │
│ Memory: Day 9 your shop 😊 · Day 21 😐     │
│──────────────────────────────────────────│
│ Profile type: student (demo profile)  💬 │
└──────────────────────────────────────────┘
```

- **Choices %** come from the fast brain for *this* person *right now*, so judges see the decision is computed, not random.
- **Why** is the biggest factor in the score, turned into a sentence by a template.
- **Memory**: last visits and how they felt. This explains loyalty and word of mouth.

### 4.2 Person states (dot colours)

| State | Colour | Meaning |
|---|---|---|
| at home / class / work | grey | not thinking about drinks now |
| deciding | orange ring | at a decision time (morning, lunch, after class, evening) |
| walking to your shop | orange | |
| walking to a competitor | blue-grey | |
| buying at your shop | green pulse | counts as a sale |
| chose elsewhere / went home | red flash, then grey | counts as a lost customer, with a reason |

### 4.3 Who lives here (personas)

Around UMM: **medical students** (hostels, exam stress, low allowance, need wifi and light), **hospital/office workers** (salary, payday spending), **local residents and families**, **daily-wage workers**.
- Generate ~400 people from **profile templates**. Use the shape of your real survey answers (occupation, income type, price sensitivity) when you have enough. For the hackathon, label them **demo profiles**.
- Each person: home point (on a residential street), day place (campus / office), traits (price sensitivity, social, needs wifi/aircon), income schedule, friends (3–5 nearby people).

---

## 5. Chatting and follow-up with our customer (the shop owner)

Two different chats. Keep them separate in the UI.

### 5.1 Chat with a simulated person (Map Studio, pinned card → 💬)
- Owner asks: "Why didn't you come today?" / "What would make you come back?"
- Answer = **template filled from that person's real state** (wallet, event, top reason, memory). Example: *"Today is the 27th and I only have 9,800 Ks. The power is cut at 6 pm and I must study, so I go where the lights stay on."*
- Under every answer: **"Built from this person's simulation state"**. When real survey reasons exist, add: "+ similar to N real survey answers".
- 4–6 fixed question buttons (no free-text AI needed for the demo) → fast, safe, never wrong.

### 5.2 Follow-up with the owner (Report view)
This answers "why does the service need **one month before opening**?"

| When | What happens | Channel |
|---|---|---|
| **Day 0** | Owner gives the idea (5 fields + location). We check the area (field walk in the real service) | App / meeting |
| **Weeks 1–4 before opening** | The simulation runs **every day** with that day's real events (power-cut schedule, exams, weather, payday). Each week the owner gets a short digest: "This week: 🟡 → 🟢 after you chose solar" | **Telegram bot** (we already have `bot/`) |
| **End of month** | Final report + meeting: range, break-even, what to change | Printed report + chat |
| **After opening** | Owner sends real daily cups (1 message a day). We compare with the forecast band and re-tune | Telegram bot |

In the demo, show this as a **timeline + a mock Telegram chat screenshot inside the Report view**, clearly labelled "example follow-up". Building the real bot flow is after the hackathon.

### 5.3 Owner Q&A box (Report view)
- 5 suggested questions: "Should I add solar?", "What price is best?", "Who are my customers?", "Why am I losing customers?", "When do I break even?"
- Each answer is a **template using run numbers** (rule D-16: the AI never invents numbers).

---

## 6. Engine (simple, in the browser)

```
for day in 1..30:
  morning: income (payday / daily wage / allowance), mood drift, today's events
  for slot in [07:30 before class, 12:30 lunch, 15:00 after class, 18:30 evening]:
    for person in people who are free in this slot:
      options = shops within reach + "home/none"
      score(shop) =  taste_match
                   + needs_match   (wifi in exams, light/power in a cut, aircon on hot days)
                   − price_pain    (price ÷ wallet × sensitivity, ×1.5 after day 25)
                   − distance_cost (more in rain)
                   + habit + memory_feeling + friend_invite
                   + small random noise
      choose by softmax(scores)  → record visit, revenue, reason
  evening: word of mouth (happy → friends' awareness ↑), habits update
```

- **Seeded random** (same seed = same run). Shop A is a fixed seed, so the replay is identical every time.
- **Reasons**: when someone considered your shop but went elsewhere, store the **biggest negative factor** (price, power, distance, no wifi…). That gives the report's "why" bars and the person card's "Why" line.
- **20 repeats** for the report range: run headless (no drawing) in a Web Worker. 400 people × 30 days × 20 runs takes seconds.
- **Weights in one file `weights.json`.** This is the bridge to the trained model: later, the decision brain (Colab) is distilled into these weights. Say this in the pitch.

**Profit (simple):** `cups × (price − cost_per_cup) − (rent + staff + power cost)`. The owner can edit costs in the "＋ New shop" drawer under "advanced". Defaults are labelled "example values".

---

## 7. Files (one simple folder)

```
synthetic-market/
└── Synthetic-Market/
    └── live/                       ← new: the hackathon demo (copy umm-map as the start)
        ├── index.html              ← 2 views
        ├── css/app.css             ← ui.html colours + umm-map layout ideas
        ├── js/map.js               ← styled map (no tiles), shops, campus, labels
        ├── js/engine.js            ← people, day loop, scoring, seeded random, repeats
        ├── js/agents-layer.js      ← canvas overlay, movement, hover hit-test
        ├── js/panels.js            ← person card, shop card, right panel, chats
        ├── js/report.js            ← results, what-if, follow-up, evidence
        ├── data/osm.geojson        ← from umm-map
        ├── data/study-area.geojson ← from umm-map
        ├── data/shops.geojson      ← 8 demo shops (demo: true)
        ├── data/events-30d.json    ← 30-day demo calendar (payday, cuts, exams, rain, hot)
        ├── data/personas.json      ← ~400 demo people
        ├── data/weights.json       ← fast-brain weights (hand-set now)
        └── vendor/                 ← leaflet + fonts, for offline
```

---

## 8. Honesty rules for the demo (important)

Judges will trust us more if we are clear. `ui.html` is only a layout/style reference; its numbers are placeholders and are **not** carried into the new app. In the new app, every "real" number comes from the survey tracker or a measured test (today: 90 rows / 11 people in the clean file); everything else is labelled demo.

**Evidence box text (example):**
- ✅ Real: OpenStreetMap roads and places (© OpenStreetMap contributors); survey started (N rows, M people); decision-brain training pipeline works in Colab.
- 🧪 Demo: the 8 shops, the people's profiles, the event calendar, the fast-brain weights.
- ⏭ Next: field walk of every shop in the UMM box, more survey answers, distil the trained model into `weights.json`.

**Pitch line:** "Everything you see is labelled real or demo. The engine is real. The data is growing every day."

---

## 9. The 3 days

Roles: **A** map & visuals · **B** engine · **C** panels, chat, report · **D** pitch, data, slides, video.
With fewer people, A+C and B+D can be one person each.

### Day 1: the living map
| Who | Task | Done when |
|---|---|---|
| A | `live/` folder from `umm-map`; tiles off; styled roads + street labels; campus block; shop building icons; offline vendor files | Map looks like "our Mandalay" and loads with Wi-Fi off |
| B | `engine.js`: people, day clock, slots, scoring, seeded random; `events-30d.json`; `personas.json` (400) | `console` shows day-by-day cups per shop |
| C | Canvas agents layer: dots move with L-paths, state colours; hover hit-test shows a basic card | Hover a dot → see name + state |
| D | Evidence box (real vs demo counts); write story + slide outline; collect today's real survey count | Slide outline + real numbers list |

**Evening check:** a day runs on the map, people walk to shops, hovering works.

### Day 2: make it smart and beautiful
| Who | Task | Done when |
|---|---|---|
| A | Night overlay, power-cut darkness for unpowered shops, busy rings, your-shop pulse, polish | Power-cut moment looks amazing |
| B | Reasons, memory, word of mouth, 20-repeat runner (Web Worker), Shop A fixed seed, Shop B live start | Report numbers come from runs |
| C | Full person card (wallet, mood, choices %, why, memory) + pin + person chat (fixed questions); right panel KPIs + trend; ＋ New shop drawer | Click a person → chat works |
| D | Report view layout (with C): traffic light, range, why bars, what-if; follow-up timeline + mock Telegram; owner Q&A templates (Burmese, checked by a native speaker) | Report view complete |

**Evening check:** full demo path works end to end: Shop A replay → Shop B live → new shop → report → what-if → chat.

### Day 3: presentation day prep
| Time | Task |
|---|---|
| Morning | Bug fixes only. No new features. Speed test on the presentation laptop. Wi-Fi off test |
| Midday | Record a **backup video** of the full demo (3 min). Slides final. Print a 1-page Burmese report |
| Afternoon | Rehearse ×5 with a timer; Q&A drill (main plan Section 21); assign who clicks and who talks |
| Before judging | Start **Shop B live** (so it is already at Day N when judges arrive); reset Shop A to Day 1 for the replay |

---

## 10. Demo script (3 minutes)

| Time | Show | Say |
|---|---|---|
| 0:00 | Map Studio, Shop A tab, Day 1 | "This is the area around the University of Medicine, Mandalay. Every dot is a person with a wallet, a mood and a plan." |
| 0:25 | **Hover** a student | "Ma Hnin: day 27, 9,800 Ks left, exams, power cut at 6. Here's what she's choosing right now, and why." |
| 0:55 | Speed 20× → evening power cut | "Watch the power cut: shops without power go dark, and students move to shops with solar." |
| 1:20 | Report for Shop A | "After 30 days, run 20 times: a range, not a promise. 🟡 risky. Here's why people didn't come." |
| 1:45 | What-if: solar + 3,000 Ks | "Add solar, lower the price → 🟢. Instant." |
| 2:05 | Pin a lost customer → chat | "Ask her why. Every answer comes from her simulated day." |
| 2:25 | Switch to **Shop B · LIVE** | "This new site started today at [time]. A real customer gets this every day for a month before opening, with weekly follow-ups on Telegram, and after opening we compare with real sales." |
| 2:45 | Evidence box | "What's real, what's demo, and what's next. Our decision brain is training on real Mandalay answers right now." |

---

## 11. Slides (keep it short: 7 slides + demo)

1. **Hook**: "Opening a shop is a bet with your savings. Test it first."
2. **Problem**: gut feeling; power cuts, paydays, exams, heat; research is too expensive.
3. **Live demo** (Map Studio → Report → Shop B live).
4. **How it works**: people with daily lives → decisions → 30 days × 20 runs → range + reasons. One brain: the Qwen decision brain fine-tuned on real survey answers (live on GPU), plus a fast fallback.
5. **Service & follow-up**: 1 month before opening → daily runs → weekly Telegram digest → final report → after opening, real sales re-tune the model.
6. **Real vs demo + next 4 months**: field walk, survey growth, trained brain → weights, Burmese AI.
7. **Business + impact**: free for young founders, paid for owners/partners; fewer failed shops; energy choices (solar). Team + ask.

---

## 12. Not doing in 3 days (cut list)

- Login, accounts, database, FastAPI, MongoDB
- Multi-step wizard (replaced by the ＋ New shop drawer)
- Live LLM chat (fixed questions + templates instead)
- Live decision brain / GPU (fast brain in the browser; trained brain shown as next step)
- PDF generator (use the browser's Print with a print stylesheet)
- Real Telegram follow-up flow (mock screenshot in the report)
- Google Maps anything

---

## 13. Decisions made today (add to the main plan's Decision Log)

| ID | Decision | Why |
|---|---|---|
| D-21 | Hackathon study area = **UMM catchment** (29th–33rd × 71st–76th St) | Small, recognisable, one team can field-walk it later |
| D-22 | **2 views only**: Map Studio + Report & Follow-up | 3 days; focus on design quality |
| D-23 | **Styled map from the OSM export, no tile server** | Custom "our Mandalay" look + works offline |
| D-24 | **Fast brain in the browser** with `weights.json`; trained model distilled into it later | Runs anywhere, instant what-ifs |
| D-25 | **Shop A (finished replay) + Shop B (live from today)** demo | Shows the "1 month before opening" service honestly |
| D-26 | Chats use **fixed questions + templates**; follow-up via Telegram (mock in demo) | Safe, fast, never invents numbers |
| D-27 | Every number on screen is labelled **real or demo** | Trust |
| D-28 | **Burmese voice AI removed** from the hackathon. UI text and chat answers use fixed written templates | 3 days; less risk; no second model |
| D-29 | **Site on Railway Pro; decisions from the fine-tuned Qwen in Colab (T4) via a tunnel.** Railway proxies `/api/decide`; Colab registers its URL with Railway; fast brain + saved answers as fallback | Railway is CPU only; Colab gives a free GPU |
