# Synthetic Market — Live Demo Plan
## Railway site + Colab decision brain + "wow at first sight" UI

> **For:** our team, to build in the 3 hackathon days.
> **Builds on:** `HACKATHON_3DAY_PLAN.md` (scope, honesty rules, decisions D-21 … D-29) and `SYNTHETIC_MARKET_MVP_PLAN.md` (long-term vision, trust ladder, pitch).
> **Starting point:** the `Synthetic-Market/umm-map/` folder (Leaflet map, OSM roads, 8 demo shops, events, campus box, fonts).
> **Decided:** no Burmese voice AI (D-28) · site on Railway Pro · decisions from our fine-tuned Qwen3.5 4B in Colab (D-29) · one live day at the match, not 30 days.
> This is a plan only. No code here.

---

## Contents
1. The goal: what judges feel in the first 10 seconds
2. System picture: Railway + Colab
3. How one decision travels (step by step)
4. The page: one screen, three moments
5. Design system (colours, fonts, motion)
6. The map: "built like real Mandalay"
7. Agents: look, states, hover card, brain trace
8. Five signature "wow" moments
9. Shop A (pre-run) vs Shop B (live today) and the "1 month ahead" story
10. Day report, chat and follow-up (no voice AI)
11. Evidence and honesty on screen
12. Judges' phones: QR viewer mode (nice to have)
13. Match-day runbook and failure plan
14. 3-day build schedule
15. 3-minute demo script
16. What we still need from the team

---

## 1. The goal: what judges feel in the first 10 seconds

Judges see many projects in a day. Most open on a login page or a slide. **Ours opens on a living city.**

The first 10 seconds must say three things without any words from us:
1. **"This is Mandalay."** Real streets (30th, 73rd…), the University of Medicine, Burmese labels.
2. **"These are people."** Dots wake up at their homes and start their day.
3. **"A real AI is thinking right now."** A visible brain status: `🧠 Decision brain online · Qwen 4B · GPU`, and a pulse every time people decide.

**Design rule:** beautiful first, then explain. Every animation must also *mean* something (no decoration without data).

---

## 2. System picture: Railway + Colab

```
 Judges / presenter browser  (https://<our-app>.up.railway.app)
        │  only talks to Railway
        ▼
┌──────────────────── RAILWAY PRO (CPU, always on) ─────────────────────┐
│  1. Website: map, agents, panels, report (static files)                │
│  2. Small API:                                                          │
│     • /api/status    → is the brain online? speed? model version?      │
│     • /api/decide    → forwards a batch of agent situations to Colab   │
│     • /api/register  → Colab tells Railway its new address (secret)    │
│     • /api/run/today → the saved decisions of today's live run         │
│     • /api/run/<id>  → saved runs (Shop A pre-run) for replay          │
│  3. Memory: every answer from the brain is saved (file / small store)  │
│  4. Fallback: if the brain is offline → "fast brain" or saved answers  │
└───────────────────────────────┬───────────────────────────────────────┘
                                │ HTTPS through a free tunnel (cloudflared)
                                ▼
┌──────────────────── GOOGLE COLAB (T4 GPU) ────────────────────────────┐
│  • Loads our fine-tuned Qwen3.5 4B + FastDecisionModel from Drive      │
│  • Small web service: "decide" = model.predict() for each situation    │
│  • On start: opens tunnel → sends its address to Railway /api/register │
│  • Sends a heartbeat every 30 s so Railway knows it is alive           │
└────────────────────────────────────────────────────────────────────────┘
```

### Why it is built this way
| Choice | Reason |
|---|---|
| Browser never calls Colab directly | The Colab address changes on every restart; the password stays secret; one place to switch to fallback |
| Colab **registers itself** with Railway | No one has to paste a URL at the match. Restart Colab, and the site finds it in seconds |
| Railway **saves every answer** | 1) backup for replay, 2) proof for judges ("look, 214 real model answers today"), 3) Shop A pre-run comes from the same store |
| Fast brain fallback | Wi-Fi or Colab can fail. The show never stops; the badge honestly switches to `⚡ fast brain` |
| No database for the hackathon | A JSON file or Railway volume is enough. Less to break |

### Security (simple but real)
- One shared secret between Railway and Colab (Railway variable + Colab cell). Never in the web page.
- Railway only forwards the **situation text + options**. No names, no personal data (agents are synthetic).
- Rate limit on `/api/decide` so a stranger cannot burn our GPU.

### Cost
- Railway: one small service, inside the Pro plan.
- Colab: free T4. Kaggle T4 notebook prepared as a second brain (same notebook).
- Note for Q&A: Colab is for the demo only. For real customers we move the same brain to a paid GPU service; only the forward address changes.

---

## 3. How one decision travels (step by step)

Live run: **1 day, about 60 agents, 4 decision times** (07:30 before class · 12:30 lunch · 15:00 after class · 18:30 evening) = about 240 model answers.

```
 Sim clock reaches 12:30 (lunch)
   │
   ├─1. Engine picks who decides now (people who are free: e.g. 48 of 60)
   ├─2. For each: write the situation in EXACTLY the training format
   │       state     = "21-year-old female student in Chanayethazan. Allowance … Day 27 …
   │                    Wallet: 9800 Ks. Power cut: 18:00–21:00. Sunny/rain: hot …"
   │       questions = same option keys as training (home / tea / cafe_b / premium / bubble),
   │                   each described with a REAL nearby map shop ("White Coat Coffee, 3,000 Ks,
   │                   generator, 400 m")
   ├─3. Browser → Railway /api/decide (one batch)
   ├─4. Railway → Colab → Qwen decision brain → probabilities for every option
   ├─5. Railway saves the answers, returns them to the browser
   ├─6. Engine picks each person's choice from the probabilities (weighted dice)
   │       maps the option key back to the real shop on the map
   │       stores a reason (biggest factor: price / power / distance / wifi / friend)
   └─7. Map: dots walk to the shops; counters, rings and hover cards update
```

### Hiding the waiting time (important for a smooth show)
- **Think ahead:** while people are walking after lunch, the engine already sends the **next** time slot's batch (15:00). The answer is ready before the clock gets there.
- **Brain moment on screen:** when a batch is sent, the clock slows and the screen shows *"Lunch: 48 people are deciding…"* with thin light-lines from each dot to the brain badge (see §8, wow #2). Waiting becomes the show.
- **Time budget:** measure `predict` speed on the T4 first.
  - If one batch of ~50 takes **≤ 15 s** → all agents use Qwen.
  - If slower → Qwen decides for the **important people** (pinned person, people near your shop, 15–20 per slot), fast brain for the rest. Hover card always shows which brain decided.

### Keep the training format (the one rule that makes the model useful)
- Same sentence order, words and units as the survey `state`.
- Same `questions` structure and option keys as training.
- We need one real row from `mandalay_decisions.jsonl` + the notebook's load/predict cells to copy the format exactly (§16).

---

## 4. The page: one screen, three moments

One page. No menus to click through. Three moments on the same screen:

| Moment | What is on screen | Time in demo |
|---|---|---|
| **A. Dawn intro** | Dark map draws itself, title, brain status, "Start the day" | 10–15 s |
| **B. Live day** | Map + people + right panel + bottom timeline | most of the demo |
| **C. Day report** | Report slides over the right side (map still visible) | 40 s |

### Layout (desktop / projector, 16:9)

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ ◈ Synthetic Market   ဆေးတက္ကသိုလ် (မန္တလေး) area      [Shop A · pre-run] [Shop B · LIVE ●]  │
│                                                     🧠 Qwen 4B online · GPU · 0.6 s     │
├──────────────────────────────────────────────────────────────┬───────────────────────┤
│                                                              │  ☀ 12:34   Tue        │
│                                                              │  ⚡ Power cut 18–21    │
│                 MAP (75% of the width)                       │  📚 Exam week          │
│                                                              │───────────────────────│
│   streets · campus · shops (mini buildings) · people         │  TODAY                │
│                                                              │  Your shop   ☕ 23 cups │
│   [hover card floats next to the person]                     │  ▁▂▅▇▅▂ by hour        │
│                                                              │  vs Gate Latte 31      │
│                                                              │───────────────────────│
│                                     ┌──────────────┐         │  🧠 BRAIN FEED         │
│                                     │ legend (mini)│         │  12:30 Ma Hnin → Gate  │
│                                     └──────────────┘         │  12:30 Ko Zaw → home   │
│                                                              │  12:31 U Myint → you ✓ │
├──────────────────────────────────────────────────────────────┴───────────────────────┤
│ ▶ ⏸  1× 5× 20×   06:00 ━━━━━━━━━━●━━━━━━━━━━━━━━━━ 22:00   [📊 Day report]             │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

- **Right panel is narrow and quiet.** The map is the hero.
- **Brain feed** is a live list of decisions, like a stock ticker. Judges see the AI working without us saying it.
- **Bottom bar:** play/pause, speed, day timeline with event marks (⚡ at 18:00, 💰 if payday), and the report button.
- **Laptop/phone:** right panel becomes a bottom sheet; hover becomes tap.

---

## 5. Design system

Reuse what `umm-map` already has; it is already a good, calm, non-"techy" style.

### Colours
| Role | Colour | Use |
|---|---|---|
| Paper (day) | `#F3EEE4` (umm-map `--paper`) | map background in daytime |
| Ink | `#1B2430` (umm-map `--ink`) | text, night background |
| Teal | `#0F6A62` (umm-map `--teal`, café colour) | brain, "online", cafés |
| Clay | `#A33B2C` (umm-map `--clay`) | campus block, lost customers |
| Saffron (your shop) | `#E88024` | **only** for the user's shop and its customers, so the eye always finds it |
| Tea brown `#8A5A32` · Bubble pink `#B43D6D` · Bakery orange `#C46A1D` | umm-map `TYPE_COLOR` | competitor types |
| Night | `#141B26` with 60% overlay | after 18:00 |
| Lamp yellow | `#FFD36A` | shop windows with power at night |

Rule: **saffron = you**, **teal = AI/brain**, **clay = lost/campus**. Never mix meanings.

### Fonts (already in umm-map)
- **Fraunces**: titles, big numbers (clock, cups). Feels warm and premium.
- **Noto Sans Myanmar**: all Burmese text, line height 1.6+.
- **Source Sans 3**: UI labels and English.
- Download all fonts and Leaflet into the project, so the page works even if the venue internet is slow.

### Motion rules
- Smooth and slow: 300–600 ms easing. Nothing flashes fast.
- Movement means something: dots move = people walk; pulse = decision; ring grows = busier shop.
- Respect "reduce motion" settings (still show, fewer effects).
- 60 fps target: all people on **one canvas layer**, not hundreds of map markers.

### Language
- Burmese first, English under it in small text (judges may be mixed). One toggle `မြန်မာ | EN`.
- Numbers always with Ks and commas: `3,500 Ks`.

---

## 6. The map: "built like real Mandalay"

**Area:** University of Medicine, Mandalay, 30th St between 73rd–74th, Chanayethazan. Study box 29th–33rd × 71st–76th (from umm-map README).
**Data:** `osm.geojson` (731 roads + 54 places), `study-area.geojson`, `field-shops.geojson` (8 demo shops), `events.json`.

### Map layers (bottom to top)
| # | Layer | Look |
|---|---|---|
| 1 | Ground | Warm paper colour. **No map tiles**: we draw everything ourselves, so it looks like *our* product and works offline |
| 2 | City blocks | Very light fill between streets; soft shadow on the study box edge; area outside the box fades out (vignette) |
| 3 | Roads | By OSM class: primary = wide white with a thin grey edge; residential = thin; service = dotted. At night roads turn dark blue-grey |
| 4 | Street names | Along the edges, like a printed city map: **30th · 31st · 73rd · 74th …** in Burmese + English |
| 5 | Campus | Clay-coloured block, label **ဆေးတက္ကသိုလ် (မန္တလေး)**, small gate icon on 30th St. During exam week a 📚 badge floats over it |
| 6 | Places | Schools and offices as tiny grey icons; names only on hover (some names are Zawgyi → convert to Unicode or hide) |
| 7 | Shops | **Mini building icons** (simple SVG, slightly 3D, front view): café with cup sign, tea shop with kettle and low stools, bubble tea with cup, bakery with bread. Each has a **busy ring** that grows with today's customers |
| 8 | Your shop | Larger, saffron, soft pulsing glow, "YOU" tag |
| 9 | People | Canvas dots (§7) |
| 10 | Weather / light | Day → evening tint → night overlay; rain = light diagonal lines; hot day = warm haze |

### Movement on real streets
Mandalay's streets are a grid. People walk **L-shaped paths** along real street lines (east–west first, then north–south). This looks like real walking without a route planner. Students come out of the campus gate; workers from offices; residents from residential streets.

### Camera
- Opens zoomed out (whole study box), then slowly glides in to the campus + your shop during the intro.
- "Follow" button on a pinned person: camera follows them for a few seconds (great for the demo).

---

## 7. Agents: look, states, hover card, brain trace

### 7.1 Who lives here (about 60 live agents)
| Group | Share | Typical day |
|---|---|---|
| Medical students | ~45% | hostel → campus → study spot; low allowance; need wifi + light in exams |
| Hospital / office workers | ~25% | office → lunch → home; salary, payday spending |
| Residents / families | ~20% | home-based, evening tea |
| Daily-wage workers | ~10% | price-sensitive, tea shop regulars |

Each agent: name, age, job, home street, day place, income type, wallet, mood, energy, stress, 3–5 friends, small memory. All synthetic, labelled "demo profile".

### 7.2 Dot design and states
| State | Look |
|---|---|
| At home / in class / at work | small grey dot, still |
| Deciding (batch sent) | dot gets a **teal ring that breathes**; thin teal line to the brain badge |
| Walking to **your shop** | saffron dot with a short fading trail |
| Walking to a competitor | dot in that shop's type colour |
| Buying at your shop | saffron pop + tiny "☕ +1" floats up |
| Went elsewhere / stayed home | small clay flash, then grey; counted as "lost", with a reason |
| Pinned (clicked) | white outline, name label, camera can follow |

### 7.3 Hover card (preview) → click to pin
```
┌─────────────────────────────────────────────┐
│ Ma Hnin · 21 · medical student      demo 🧪 │
│ 31st St hostel · allowance, paid on the 1st │
│─────────────────────────────────────────────│
│ 💰 9,800 Ks   ▓▓░░░░░ low (day 27)          │
│ 🙂 tired     ⚡ energy low    📚 exams       │
│ Today: ☀ 38°C · power cut 18:00–21:00       │
│─────────────────────────────────────────────│
│ 🧠 Decision brain (Qwen 4B) says, 12:30:    │
│   Gate Latte      ███████████  46%   ← went │
│   Tea shop        █████        24%          │
│   Your shop       ████         18%          │
│   Stay home       ██           12%          │
│ Why: needs light + wifi to study tonight;   │
│      your shop has no power backup          │
│ Memory: Day 9 your shop 😊                   │
│─────────────────────────────────────────────│
│ [🔍 Brain trace]   [💬 Ask]   [🎥 Follow]    │
└─────────────────────────────────────────────┘
```
- Percentages are the **real numbers returned by the model** for this person at this time.
- The source label is always shown: `🧠 Qwen 4B` or `⚡ fast brain` or `💾 saved answer`.
- "Why" = the biggest factor, written by a fixed template (not AI text).

### 7.4 Brain trace (for technical judges)
A drawer that opens from the card:
- **Sent:** the exact situation text and options sent to the model.
- **Returned:** raw probabilities, model name and version, GPU, time taken (e.g. 0.62 s).
- **Picked:** the dice result and the shop it mapped to.

This proves it is a real model call, not a script. Technical judges love this. Owners never need to open it.

---

## 8. Five signature "wow" moments

Plan each one carefully; these are what judges remember.

### Wow 1: Dawn intro (first 10 seconds)
1. Black screen → streets draw themselves in thin light lines (roads animate from the campus outward), 2–3 s.
2. Campus block fades in with its Burmese name; shops "switch on" one by one with a soft light.
3. Title appears: **"Test your shop before you open it."** / **"ဆိုင်မဖွင့်ခင် အရင်စမ်းကြည့်ပါ"** (native speaker to check).
4. Brain badge connects: `Connecting to decision brain… 🧠 online · Qwen 4B · GPU`.
5. Clock `06:00`. Dots appear at homes like small lights in windows. Sky turns from dawn to day.
6. Button: **"Start the day"**.

### Wow 2: The thinking wave (every decision time)
At 12:30, dots that are deciding get breathing teal rings; thin teal lines rise from them to the brain badge; the badge pulses; then answers "rain back" and dots start walking at the same time. The brain feed fills up. **Judges *see* the AI deciding for 50 people at once.**

### Wow 3: Power cut at 18:00
- The screen goes dark-blue. Shops **without** power go dark (windows off). Shops with **generator / solar** keep warm lamp-yellow windows.
- Students with exams leave dark places and stream toward lit shops.
- Banner: `⚡ မီးပျက်ချိန် 18:00–21:00`. Counters jump for powered shops.
- This is the local insight Mandalay judges recognise immediately. **Only claim it if the model output shows it.**

### Wow 4: Word of mouth
In the evening, a happy customer of your shop sends a soft saffron arc to 1–2 friends' homes ("Ko Zaw told Ma Thida about your shop"). Those friends become "aware" (a small saffron dot in their home ring).

### Wow 5: Instant what-if (in the day report)
Toggle **"add solar"** or move the price slider → the report splits into **Before | After** columns and the numbers count up/down smoothly. The map behind replays the evening with your shop now lit during the power cut.
- For speed, what-if re-runs use the fast brain (seconds). If time allows, ask Qwen again for just the evening slot and show "confirmed by decision brain ✓".

---

## 9. Shop A (pre-run) vs Shop B (live today) and the "1 month ahead" story

### Two tabs at the top
| Tab | What it is | How it runs |
|---|---|---|
| **Shop A · pre-run** | A site we ran **before the hackathon** (e.g. the last 7 days, one run per day) | **Replays saved Qwen answers** from Railway. Timeline can jump day by day. Shows "Day 1 … Day 7" trend and the weekly summary |
| **Shop B · LIVE** | A new site we start **at the event, today** | Live Qwen decisions through Railway + Colab. The run started that morning, so when judges arrive it is already at e.g. 14:20 |

### The "1 month ahead" story (said by us, shown as a strip)
```
 Our service:  ●──────────●──────────●──────────●──────────●─────────► open the shop
            Day 0      Week 1      Week 2      Week 3      Week 4     After opening:
            setup      daily runs with real events (power cuts,       owner sends real sales,
            + field    exams, weather, payday) · weekly digest        we compare and re-tune
            check      on Telegram
                       ▲ Shop A is here (pre-run)     ▲ Shop B started today
```
- One run per day, with **that day's real events**. Over a month this becomes a strong forecast.
- At the hackathon we show: Shop A = several real days of this service, Shop B = day one of a new customer.

### Owner's "new shop" drawer (to create Shop B or a new idea)
Click a spot on the map → small drawer: name · type · main drink price · power (none / generator / solar) · wifi / aircon · seats → **Start live run**. The new building appears with a small "construction → open" animation.

---

## 10. Day report, chat and follow-up (no voice AI)

### 10.1 Day report (slides over the right half; map stays visible)
```
┌───────────────────────────────────────────────┐
│ 🟡 Today: risky, but fixable                  │
│ Shop B · Day 1 · 214 decisions by Qwen 4B     │
├───────────────────────────────────────────────┤
│ Cups today        41   (break-even needs 75)  │
│ Revenue           123,000 Ks                  │
│ Came / considered 41 / 96                     │
├───────────────────────────────────────────────┤
│ Why people didn't come                        │
│ ⚡ Power cut, no light     ██████████  38%     │
│ 💰 Price vs tea shop       ███████     27%     │
│ 🚶 Too far                 ████        15%     │
│ (tap a reason → those people light up on map) │
├───────────────────────────────────────────────┤
│ What if…  [☐ solar]  price ──●── 3,000 Ks     │
│ → 🟢 61 cups (+20) · evening +14               │
├───────────────────────────────────────────────┤
│ 📅 Follow-up plan  ·  🔍 Evidence  ·  🖨 Print │
└───────────────────────────────────────────────┘
```
(Numbers above are layout examples only. All real numbers come from the run.)

### 10.2 Chat with a simulated person (no AI text generation)
- Pinned card → 💬 Ask → 4 fixed question buttons:
  1. "ဒီနေ့ ဘာလို့ မလာတာလဲ?" (Why didn't you come today?)
  2. "ဘာဖြစ်ရင် လာမလဲ?" (What would make you come?)
  3. "ဈေးနှုန်း ဘယ်လောက်ဆို အဆင်ပြေလဲ?" (What price is OK?)
  4. "ဘယ်အချိန် အလာများလဲ?" (When do you usually come?)
- Answer = **fixed Burmese sentence with blanks** filled from this person's state and the model's top reason (wallet, day, event, shop, price). Written once by us, checked by a native speaker.
- Under each answer: `From this person's simulation · decided by 🧠 Qwen 4B at 12:30`.
- Answers appear with a short "typing…" animation, so it feels like chat.

### 10.3 Follow-up with the owner (shown, not built fully)
- **Follow-up timeline** (the strip in §9) inside the report.
- **Mock Telegram screen** (phone frame) showing an example weekly digest: "Week 2: 🟡 → 🟢 after solar. Evening customers +30%." Clearly labelled "example".
- We already have a Telegram bot (`bot/`); real follow-up flow is after the hackathon.

---

## 11. Evidence and honesty on screen

A small `🔍 Evidence` panel (from the report and the top bar). Three columns:

| ✅ Real | 🧪 Demo | ⏭ Next |
|---|---|---|
| OpenStreetMap streets and places (© OpenStreetMap contributors) | The 8 shops | Field walk of every shop in the study box |
| Decision brain: Qwen3.5 4B fine-tuned on **N** survey answers from **M** people (live counts) | People profiles | More survey answers → retrain |
| Today's **K** model answers, saved and checkable | Event calendar | Real sales from pilot shops → compare |
| Test result on held-out people vs "always home" baseline (**only if measured**) | Costs and break-even defaults | Paid GPU for real customers |

Rules:
- Every "real" number is read live from Railway (survey count, answers today), never typed by hand.
- Everything synthetic has the `demo 🧪` tag.
- Pitch line: *"Everything here is labelled real or demo. The brain is real and running now. The data grows every day."*

---

## 12. Judges' phones: QR viewer mode (nice to have)

- A QR code in the corner: **"Watch on your phone"**.
- Phones open the same Railway site in **viewer mode**: they read today's live run from `/api/run/today` (saved answers), so they see the same people and can tap any person to see their card.
- Phones never call the brain (no extra GPU load).
- Effect: judges hold the living city in their own hands while we talk. Build only if Day 2 is finished.

---

## 13. Match-day runbook and failure plan

### Timeline
| When | Who | Action |
|---|---|---|
| Day before | B | Full rehearsal day with Qwen; Railway saves all answers → this becomes the **backup replay** of Shop B, and adds a day to Shop A |
| Day before | D | Record a 3-min backup video of the full demo |
| Morning, 2 h before | B | Start Colab (T4), load model, start service + tunnel → it registers itself with Railway. Check `🧠 online` on the site |
| Morning | B | Start **Shop B live** so the day is already running when judges arrive |
| Same time | B | Open the Kaggle backup notebook (ready, not running) |
| During | B | Keep the Colab tab active; watch the brain badge and the speed number |
| Before judges | A | Reset Shop A replay to Day 1; zoom map to the intro view; browser full screen; notifications off |

### What can go wrong and what the screen does
| Problem | What happens on screen | What we do |
|---|---|---|
| Colab disconnects | Badge turns `⚡ fast brain`; show continues | Restart Colab; it re-registers by itself (~2 min) |
| Venue Wi-Fi bad | Badge `💾 saved answers` | Switch to replay of yesterday's saved Qwen run (same visuals) |
| Model too slow | "Deciding…" lasts longer | Turn on "important people only" mode (§3) |
| Railway down | — | Run the same site from the laptop (local copy) with saved answers |
| Laptop / projector issue | — | Play the backup video |

The demo has **4 layers of safety**: live Qwen → fast brain → saved answers → video.

---

## 14. 3-day build schedule

Roles: **A** map & visuals · **B** Railway + Colab + engine · **C** agents, cards, panels, chat · **D** report, pitch, data, video.

### Day 1: the city lives and the brain connects
| Who | Task | Done when |
|---|---|---|
| A | New app folder from `umm-map`; drop tiles; draw roads, street labels, campus, blocks; shop building icons; local fonts + Leaflet | Map looks like "our Mandalay" offline |
| B | Railway service with website + status/decide/register; Colab notebook: load model, service, tunnel, auto-register, heartbeat; **measure speed** | Site shows `🧠 online`; one test decision round-trip works |
| C | Canvas people layer; L-shaped walking; state colours; basic hover card | 60 dots live a day on the map |
| D | Get real survey counts; copy exact training format (`state` + `questions`) from one real row; write demo personas | Format sheet ready for B |

**Evening check:** a day runs; at lunch, real Qwen answers move real dots.

### Day 2: make it beautiful and clear
| Who | Task | Done when |
|---|---|---|
| A | Dawn intro, day → night light, power-cut blackout with lit windows, busy rings, your-shop glow | Wow 1 and Wow 3 work |
| B | Think-ahead batches; saving answers; Shop A replay from saved runs; fallback switching; "important people only" mode | Pull the Wi-Fi: show continues |
| C | Full hover card + pin + brain trace + follow camera; thinking wave (Wow 2); brain feed; word-of-mouth arcs | Click a person → everything explains itself |
| D | Day report + reasons → highlight on map + what-if (Wow 5); chat templates in Burmese (native check); follow-up strip + mock Telegram; evidence panel | Report complete |

**Evening check:** whole demo path end to end, twice, without errors.

### Day 3: polish and practise only
| Time | Task |
|---|---|
| Morning | Bug fixes, speed on the presentation laptop, projector colours (night scenes must be readable on a projector!) |
| Midday | Rehearsal run with Qwen (saved as backup); record backup video; slides final |
| Afternoon | Rehearse 5×, timer; Q&A drill; one person clicks, one person talks |
| Optional | QR viewer mode, if everything else is done |

---

## 15. 3-minute demo script

| Time | Screen | Say |
|---|---|---|
| 0:00 | Dawn intro plays | (silence for 5 seconds, let it draw) "This is the area around the University of Medicine, Mandalay." |
| 0:15 | Dots wake up | "Each light is a person: a student, a nurse, a worker. Each has a wallet, a mood and a day ahead." |
| 0:30 | Shop B LIVE tab, clock near 12:30 | "This shop started its test this morning. Watch lunchtime." |
| 0:40 | **Thinking wave** | "Right now, 48 people are asking our decision brain where to go. It is Qwen, fine-tuned on real Mandalay survey answers, running on a GPU." |
| 1:00 | Hover Ma Hnin | "Ma Hnin: day 27, 9,800 Ks left, exams. 46% Gate Latte, 18% our shop. Why? She needs light tonight." |
| 1:15 | Brain trace | "This is exactly what the brain received and answered. No script." |
| 1:25 | Speed to 18:00, **power cut** | "6 pm: power cut. Shops without power go dark. Students move to the light." |
| 1:50 | Day report | "Today: risky. 38% of lost customers left because of the power cut." |
| 2:05 | What-if: solar | "Add solar: from 41 to 61 cups." (use real result) |
| 2:20 | Ask chat | "Ask her why. Every answer comes from her simulated day." |
| 2:30 | Shop A tab + 1-month strip | "A real customer gets this every day for one month before opening, with real events each day, and a weekly report on Telegram." |
| 2:45 | Evidence panel | "What's real, what's demo, and what's next. Test your shop before you open it." |

---

## 16. What we still need from the team

| # | Need | Why | Who |
|---|---|---|---|
| 1 | One real row from `mandalay_decisions.jsonl` | Copy the exact training format for `state` and `questions` | D |
| 2 | The notebook's model **load** cell and **predict** cell | Colab service must call the model the same way | B |
| 3 | `predict` speed on T4 (seconds per answer, and per batch of 50) | Decides "all agents" vs "important people only" | B |
| 4 | Test result on held-out people vs "always home" baseline | Only real numbers on the evidence panel | B |
| 5 | Origin of `mandalay_decisions (2).jsonl` and check of `(3).jsonl` | Make sure the model was not trained on generated rows | D |
| 6 | Native-speaker check of all Burmese text (intro line, chat templates, labels) | Trust | D |
| 7 | Your UI design ideas / map code (as you offered) | Merge before Day 1 build | Team |

---

### Decisions in this plan (add to the Decision Log)
| ID | Decision |
|---|---|
| D-30 | One screen, three moments (intro, live day, day report). No other pages |
| D-31 | Live run = **1 day, ~60 agents, 4 decision times**, Qwen via Railway → Colab; Shop A = replay of saved Qwen runs |
| D-32 | Colab **registers itself** with Railway; Railway saves every answer; fallback order: Qwen → fast brain → saved answers → video |
| D-33 | Colour meaning fixed: saffron = your shop, teal = AI brain, clay = lost/campus |
| D-34 | Every card shows which brain decided (`🧠 Qwen` / `⚡ fast` / `💾 saved`) and has a brain trace |
