# Synthetic Market — MVP Plan, Pitch & Roadmap

> **Test your business in a virtual Mandalay before you risk real money.**
> Working name: *Synthetic Market* (final brand name: see Decision D-20)
> First market: **coffee shops in Mandalay** · Goal: **win first prize** · Extra budget: **$0**

| Field | Value |
|---|---|
| Document version | v1.0 (2026-12-07) |
| Owner | Team Synthetic Market |
| Status | Data collection in progress |
| Next review | Update the Survey Tracker (Section 3) every 2–3 days |

---

## Table of Contents

1. [One-Page Summary](#1-one-page-summary)
2. [Decision Log — Everything We Decided](#2-decision-log--everything-we-decided)
3. [Survey Tracker (update this)](#3-survey-tracker-update-this)
4. [The Problem](#4-the-problem)
5. [The Solution](#5-the-solution)
6. [Two-Brain Architecture](#6-two-brain-architecture)
7. [Burmese Voice — Which Model and Why](#7-burmese-voice--which-model-and-why)
8. [Map Plan — OpenStreetMap Now, Google Later](#8-map-plan--openstreetmap-now-google-later)
9. [Simulation Engine](#9-simulation-engine)
10. [UI / UX Plan (main focus)](#10-ui--ux-plan-main-focus)
11. [Earning Trust from Traditional Business Owners](#11-earning-trust-from-traditional-business-owners)
12. [MVP Build Plan & Timeline](#12-mvp-build-plan--timeline)
13. [Validation — Proof That It Is Real](#13-validation--proof-that-it-is-real)
14. [Pitch: Presentation Plan to Win First Prize](#14-pitch-presentation-plan-to-win-first-prize)
15. [Selling Points](#15-selling-points)
16. [Business Model](#16-business-model)
17. [Business & Economic Impact](#17-business--economic-impact)
18. [Eco Side — Environment & Ecosystem](#18-eco-side--environment--ecosystem)
19. [Competition](#19-competition)
20. [Risks & Mitigations](#20-risks--mitigations)
21. [Judge Q&A Bank](#21-judge-qa-bank)
22. [4-Month Burmese AI Training Plan](#22-4-month-burmese-ai-training-plan)
23. [Future Roadmap](#23-future-roadmap)
24. [Team Roles](#24-team-roles)
25. [Demo-Day Checklist](#25-demo-day-checklist)
26. [Open Decisions (still to make)](#26-open-decisions-still-to-make)

---

## 1. One-Page Summary

**Problem.** In Mandalay, most people open a coffee shop based on gut feeling. They spend their savings on rent, renovation, machines and stock — and only learn *after opening* whether the price, location or concept works. Traditional business owners who want to expand (e.g. a tea-shop owner opening a modern café) face the same risk. Market research firms are too expensive for small businesses, and generic AI chatbots don't know Mandalay.

**Solution.** Synthetic Market builds a **virtual Mandalay** filled with thousands of simulated customers. Each one has a real-world profile, a wallet that changes every day, moods, habits, friends, and reacts to paydays, heat, rain and **power cuts**. The owner describes a shop idea; we simulate 30 days and show:
- expected customers and profit **as a range** (not a magic number),
- break-even point,
- who buys, who doesn't, **and why**,
- what changes the result (price, location, generator/solar, wifi, aircon).

**Why it is real (not an AI toy).**
- The "decision brain" is trained on **real decisions from real Mandalay people** (our scenario survey).
- Café data comes from **our own field checks**, not guesses.
- We **test our predictions** against real café customer counts and show the accuracy openly.
- The AI **never invents numbers** — numbers come from the simulation engine; the AI only explains them in Burmese.

**Two brains.**
1. **Decision brain** — Qwen3.5 4B + decision head, fine-tuned on our survey → gives probabilities for each choice.
2. **Burmese voice** — explains results, writes the report and answers "why" questions in natural Burmese, using real survey quotes.

**Cost.** $0 extra: free Colab/Kaggle GPU, open models, OpenStreetMap + our field data, Railway Pro (already paid).

**Big vision.** Become **Myanmar's consumer-intelligence platform**: from coffee shops in Mandalay → all small-business categories → all major cities, powered by the first **Burmese consumer-behaviour AI** trained on real local data.

---

## 2. Decision Log — Everything We Decided

> Rule: every important choice goes here with the reason. If we change a decision, we add a new row instead of deleting the old one.

| ID | Area | Decision | Why | Revisit when |
|---|---|---|---|---|
| D-01 | Idea | Build **Synthetic Market** (not the Co-Founder Agent / Diaspora Bridge) | Most "future vision", directly helps entrepreneurs, software-only, strong demo | — |
| D-02 | Scope | First city **Mandalay**, first category **coffee shops** | Focus = depth and real data; coffee shops are a common youth business and easy to explain | After hackathon |
| D-03 | Study area | **One downtown zone + one university zone** (exact boundary: see Open Decisions) | Small area = we can field-check every café | When field data is complete |
| D-04 | Data philosophy | **Real data first**: survey + field checks + café counts. No fake data in final training | Trust; judges and business people ask "is it real?" | Never |
| D-05 | Survey format | 4 files: respondents / scenarios / responses → training JSONL (`state` / `questions` / `gold`) | Matches Unsloth decision-model format; clean pipeline | If Unsloth format changes |
| D-06 | Survey questions | Per scenario: **where** (choice), **with friends** (yes/no), **spend level** (0–3), **why** (free text) | Covers the simulation's needs; "why" feeds the Burmese voice | After first 300 rows |
| D-07 | Decision brain | **Qwen3.5 4B + Unsloth FastDecisionModel** (LoRA r=16) | Strong reasoning for size, Apache 2.0, outputs calibrated probabilities, official notebook | After first real training |
| D-08 | Training platform | **Free Google Colab T4** (Kaggle as backup); checkpoints to Google Drive | $0; practice run proved it works (~1.5 min/step, 10.6 GB peak memory) | If sessions keep dropping |
| D-09 | Fast brain | **Distil** the decision brain into a fast math (logit) model for instant what-ifs on CPU | Decision model needs a GPU; demo must be instant and offline | After distillation test |
| D-10 | Burmese voice | **Template-first + LLM polish**; model chosen by 20-prompt native-speaker test between **burmese.ai Base Burmese LLM** and **Qwen3.5 4B** (see Section 7) | Correctness (numbers never invented) + natural Burmese | After voice test |
| D-11 | Long-term Burmese base | Train our 4-month Burmese model on an **Apache-2.0 base** (Qwen3.5 / Gemma 4) unless burmese.ai confirms a clear commercial license | License safety for a startup | When burmese.ai clarifies license / releases Foundation Model |
| D-12 | Map | **OpenStreetMap + our own field mapping** now; **Google Maps comparison** later | Google not possible now; OSM is open and free; field data is our own asset | When budget/billing is available |
| D-13 | Hosting | **Railway Pro**: frontend + API + MongoDB + what-if service. Heavy simulation runs in Colab | Already paid; GPU work stays on free Colab | When paying customers arrive |
| D-14 | Budget | **$0 extra spend** for MVP | No budget | When we get prize money / grants |
| D-15 | Output style | Always show **ranges + assumptions + data sources**, never a single magic number | Trust and honesty | Never |
| D-16 | AI rule | **AI never creates numbers.** Numbers come from the engine; AI only explains | Prevents hallucinated facts | Never |
| D-17 | Language | **Burmese-first UI** (English toggle) | Target users are Burmese speakers, many are not comfortable with English | — |
| D-18 | Demo strategy | Pre-run main simulations; live what-ifs use the fast brain; full **offline mode** + backup video | Venue internet and GPU are not guaranteed | — |
| D-19 | Privacy | Survey is anonymous (`respondent_id` only), consent first, no phone/Telegram IDs in data files | Ethics + trust | — |
| D-20 | Brand | Working name "Synthetic Market"; final Burmese-friendly brand to be chosen | Need a name that traditional owners remember | Before pitch deck is final |

---

## 3. Survey Tracker (update this)

> Update after each collection day. Targets: **minimum** 100 people / 1,200 valid rows, **good** 170 people / 2,000 rows, **stretch** 400+ people / 5,000 rows.

| Date | Respondents (total) | Scenario rows (total) | Valid rows (after quality checks) | Students / Workers / Others | Notes |
|---|---|---|---|---|---|
| 2026-12-07 | `__` | `__` | `__` | `__ / __ / __` | Collection started |
| | | | | | |
| | | | | | |

**Balance check (fill when ≥ 300 rows):**

| Situation | Rows | Target share | OK? |
|---|---|---|---|
| Power cut | `__` | ≥ 25% | ☐ |
| Payday (day 1–3 / 28–30) | `__` | ≥ 20% | ☐ |
| Month-end low wallet | `__` | ≥ 20% | ☐ |
| Friend invite | `__` | ≥ 30% | ☐ |
| Rain | `__` | ≥ 15% | ☐ |
| Hot day (≥ 36°C) | `__` | ≥ 30% | ☐ |
| Exam week (students) | `__` | ≥ 15% of students | ☐ |

**Quality rules:** drop rows with no consent, answer time < 4 s, failed attention check, or repeated impossible choices (price > wallet).

**Training checkpoints:** retrain at **300 → 700 → 1,200 → 2,000** valid rows and record accuracy each time (this curve is a pitch slide).

| Rows used | Accuracy before training | Accuracy after | ECE | Date |
|---|---|---|---|---|
| | | | | |

---

## 4. The Problem

### 4.1 For young founders
- Savings or family money is spent **before** knowing if the idea works.
- Decisions are based on: "My friend's café is busy", "this street looks good", "3,500 Ks feels right".
- Mistakes are expensive and slow to discover: wrong price, wrong location, no generator, wrong customer group.

### 4.2 For traditional business owners
- Example: a tea-shop owner (20+ years of experience) wants to open a modern café for young people. Their experience is valuable but **young customers behave differently**.
- They don't trust "AI" — they trust **experience, people they know and proof**.
- Market research firms are expensive and slow, and rarely cover small local decisions.

### 4.3 Mandalay-specific realities nobody models
- **Power cuts** change where people go (cafés with generators/solar get crowds).
- **Heat** (hot season) changes demand for aircon and cold drinks.
- **Payday cycles** (monthly salary vs daily wage vs allowance) change spending day by day.
- **Inflation** makes customers more price-sensitive.
- **Tea shops** at 600–1,200 Ks are a strong low-price competitor to cafés.

> **Pitch line:** "In Mandalay, opening a shop is a bet. We turn the bet into a test."

*(Add a real statistic with a source if available — e.g. a business-failure or youth-entrepreneurship figure. Never use a number without a source.)*

---

## 5. The Solution

### 5.1 What the user does (5 minutes)
1. **Describe the shop** — form wizard (or Burmese free text / voice later): type, price, location, seats, generator/solar, wifi, aircon, opening hours, costs.
2. **Check the map** — see nearby cafés and tea shops (our field-checked data).
3. **Adjust assumptions** — "From my experience, rent is 900,000 Ks, customers come mostly after 4 pm".
4. **Run simulation** — 30 days of virtual Mandalay.
5. **Read the result** — traffic light (green / yellow / red), profit range, break-even, who buys and why.
6. **Try what-ifs** — price 2,800 Ks? add solar? move closer to the university?
7. **Ask customers why** — talk to synthetic customers whose answers are based on real survey quotes.
8. **Download the Burmese report** (PDF, printable).

### 5.2 What makes it different
| Others | Synthetic Market |
|---|---|
| Gut feeling | Data from real Mandalay people |
| Generic AI chatbot invents answers | AI trained on local decisions; numbers come from a transparent engine |
| One number ("you will earn X") | Ranges + confidence + assumptions |
| Expensive consultants | Free for young founders, affordable for SMEs |
| Ignores power cuts, paydays, heat | Built around Mandalay's daily reality |

---

## 6. Two-Brain Architecture

### 6.1 Overview

```
┌──────────────────────────── DATA LAYER ────────────────────────────┐
│ Scenario survey (Telegram)  → real decisions (training data)       │
│ Field mapping (team)        → cafés: price, generator, wifi, seats │
│ OpenStreetMap (Overpass)    → roads, schools, universities, markets│
│ Café counts (team)          → real visitor numbers (validation)    │
│ Owner interviews            → costs, local knowledge, quotes       │
└──────────────────────────────────┬─────────────────────────────────┘
                                   ▼
┌──────────────────────────── AI LAYER ──────────────────────────────┐
│ BRAIN 1 — DECISION BRAIN                                           │
│   Qwen3.5 4B + FastDecisionModel head (LoRA), trained on survey    │
│   Input: persona + today's situation + options                     │
│   Output: calibrated probabilities (where / with friends / spend)  │
│   Runs: Colab/Kaggle GPU, batch mode                               │
│                                                                    │
│ BRAIN 1b — FAST BRAIN (distilled)                                  │
│   Logit model fitted to Brain 1's probabilities                    │
│   Runs: CPU (Railway / laptop) → instant what-ifs, offline demo    │
│                                                                    │
│ BRAIN 2 — BURMESE VOICE                                            │
│   Template-first + LLM polish (model chosen in Section 7)          │
│   Explains results, writes report, answers "why" questions         │
│   Grounded in real survey "why" answers (retrieval)                │
└──────────────────────────────────┬─────────────────────────────────┘
                                   ▼
┌──────────────────────── SIMULATION ENGINE ─────────────────────────┐
│ 5,000–10,000 personas · 30 days · daily events · word of mouth     │
│ Monte Carlo (20–50 runs) → ranges                                  │
└──────────────────────────────────┬─────────────────────────────────┘
                                   ▼
┌──────────────────── APP LAYER (Railway Pro) ───────────────────────┐
│ React frontend (Burmese-first) · FastAPI · MongoDB                 │
│ Results store · Report generator · What-if service (fast brain)    │
└────────────────────────────────────────────────────────────────────┘
```

### 6.2 Brain 1 — Decision brain (details)

| Item | Choice |
|---|---|
| Base model | `unsloth/Qwen3.5-4B` (Apache 2.0) |
| Method | Unsloth **FastDecisionModel** — adds a decision head; scores every option in one pass |
| Fine-tuning | LoRA r=16, alpha=16, 4-bit load; T4 trains in float32 (~1.5 min/step measured) |
| Questions | `where` (choice), `with_friends` (yes/no), `spend` (score 0–3) |
| Output | Probabilities, e.g. Café B 0.58 / tea shop 0.30 / home 0.12 |
| Calibration | Built-in `calibrate()` on held-out rows (ECE = calibration error) |
| Proof so far | Practice run on Unsloth's demo dataset: accuracy 0.31 → 0.65 after 20 steps (pipeline proof only; not our data) |
| Where it runs | Colab/Kaggle GPU in **batch mode** — all agents' decisions for one day in one batch |
| Why probabilities matter | Agents **sample** from probabilities → realistic variety, not robots |

**When is Brain 1 called?** Only on **"interesting days"** for an agent (payday, power cut, invite, exam, bad experience, new shop nearby). Normal days use the fast brain. This keeps GPU time small.

### 6.3 Brain 1b — Fast brain (distillation)
- Generate many synthetic situations → ask Brain 1 for probabilities → fit a multinomial logit model (weights for price pain, distance, generator, wifi, aircon, social pull, habit, mood…) to match them.
- Measure **agreement** between fast brain and Brain 1 on held-out situations (target: high agreement; report the real number).
- Benefits: runs on any laptop, instant what-ifs, works offline on stage, and **the weights are explainable** ("price matters 2× more at month-end").

### 6.4 Brain 2 — Burmese voice (summary; details in Section 7)
- **Never invents numbers.** It receives a structured result (JSON) and must only explain it.
- **Template-first:** key sentences (profit range, break-even, traffic light) use fixed, reviewed Burmese templates → always correct.
- **LLM polish:** the model writes the explanation paragraphs and interview answers.
- **Grounded quotes:** interview answers are built from **real survey "why" answers** (retrieved by similar profile + situation). Every quote shows "based on N real answers".

### 6.5 Data flow for one simulation
```
User shop idea (form) ──► Scenario spec (JSON)
        │
        ▼
Personas (from survey distributions) + World (OSM + field data + events calendar)
        │
        ▼
Day loop 1..30:
   normal agent-days ───────────► Fast brain (CPU)
   interesting agent-days ──────► Decision brain (GPU batch)
   sample choices → update wallet, mood, habits, memories → word of mouth
        │
        ▼
Monte Carlo 20–50 runs (fast brain) ──► ranges
        │
        ▼
Result JSON ──► Burmese voice ──► dashboard text + PDF report + interviews
```

---

## 7. Burmese Voice — Which Model and Why

### 7.1 What "Burmese voice" must do
| Job | Example | Risk if wrong |
|---|---|---|
| Explain results | "Profit is likely between X and Y Ks in month 1 because…" | Wrong numbers → lose trust |
| Write the report | 2–3 page Burmese report, printable | Broken Burmese → looks unprofessional |
| Interview answers | Synthetic customer: "I can't spend 3,500 Ks twice a week…" | Fake-sounding → judges doubt it |
| UI microcopy | Buttons, hints, tooltips | Mostly human-written; LLM not needed |
| (Later) Read aloud | Text-to-speech for owners who prefer listening | Pronunciation errors |
| (Later) Voice input | Owner speaks the idea | Speech recognition errors |

### 7.2 Text model options

| Option | What it is | Strengths | Weaknesses | License |
|---|---|---|---|---|
| **burmese.ai Base Burmese LLM** (`5w4n/base-burmese-llm`, Q4_K_M GGUF) | Llama-2-7B fine-tuned on 52K Burmese instructions | Burmese-first; local Myanmar project (strong story + partnership chance); runs in LM Studio/Ollama | Old base (Llama-2); 7B is slow on CPU; alpha; no published benchmarks | **Unclear**: site says Apache 2.0, Hugging Face says llama2 → confirm before commercial use |
| **Qwen3.5 4B** (`unsloth/Qwen3.5-4B-GGUF`) | Modern multilingual small model | Same family as the decision brain; Apache 2.0; faster (~2.8 GB Q4) | Burmese quality unknown → must test | Apache 2.0 |
| **Gemma 4 E4B** | Modern multilingual model from Google | Strong multilingual reputation; Apache 2.0 | Heavier (~6.6–9.5 GB); slow on a 16 GB laptop | Apache 2.0 |
| Southeast-Asia-focused open models (e.g. the SEA-LION family) | Models trained for SEA languages | May be strong in Burmese | Check whether the current version covers Burmese and its size/license | Check per model |
| Paid API (e.g. Claude) | Hosted model | Highest quality, no hardware | Costs money (small per report) | Commercial terms |

### 7.3 Decision
**MVP (hackathon):**
1. Run a **20-prompt Burmese test** on **burmese.ai Base Burmese LLM** and **Qwen3.5 4B** (add Gemma 4 E4B if time allows).
2. **3 native speakers** rate each answer 1–5 on: fluency, correctness, natural tone, follows instructions (no invented numbers).
3. **Winner becomes the Burmese voice.** Tie-breaker: prefer burmese.ai for the Burmese-first story *if* quality is equal; prefer Qwen3.5 if license or speed matters.
4. **Safety net:** template-first design means the report is correct even if the LLM is weak.

**Long-term (4-month training, Section 22):** fine-tune an **Apache-2.0** base (Qwen3.5 or Gemma 4) on our Burmese business + survey corpus, **unless** burmese.ai confirms a clear license or releases its Foundation Model — then evaluate it as the base and explore a partnership.

### 7.4 The 20-prompt Burmese voice test

| # | Type | Count | What we check |
|---|---|---|---|
| 1 | Explain a result JSON in Burmese | 6 | Uses only given numbers; clear; correct Ks formatting |
| 2 | Synthetic customer interview (given profile + real reasons) | 6 | Natural, matches profile, no invented facts |
| 3 | Report summary paragraph | 4 | Professional tone for older business owners |
| 4 | Simple advice ("what should I change?") | 4 | Practical, polite, not over-confident |

Record: score per prompt, average per model, tokens/sec on the laptop, and any wrong numbers (**any invented number = fail for that prompt**).

### 7.5 Speech (stretch goal, not required for MVP)
| Need | Option | Note |
|---|---|---|
| Text-to-speech (read report aloud) | Meta **MMS-TTS** Burmese model (open) | Good for demo; license is **non-commercial (CC-BY-NC)** → product needs another option |
| Text-to-speech (product) | Cloud TTS with Burmese neural voices (e.g. Microsoft Azure Speech has Burmese voices and a free tier) | Verify current free quota and terms |
| Speech-to-text (voice input) | Whisper / MMS ASR | Burmese accuracy is limited → future feature |

**Why voice matters:** many traditional owners prefer **listening and speaking** over reading long text. A "▶ Listen to the report" button is a strong trust and accessibility feature.

### 7.6 Burmese text hygiene (must do)
- Convert any **Zawgyi** input to **Unicode** before processing (survey answers may contain Zawgyi).
- Use Myanmar Unicode fonts in the UI (e.g. Noto Sans Myanmar / Padauk).
- Keep a **glossary** (township names, café terms, Ks formatting) so the voice uses consistent words.

---

## 8. Map Plan — OpenStreetMap Now, Google Later

### 8.1 Why OSM + our own field data
- Google Maps API is not possible now (billing).
- OSM is free and open, good for **roads, universities, schools, markets, landmarks**, but **weak for Mandalay cafés**.
- So we **map the cafés ourselves** → this becomes **our own data asset**, which no competitor has.

### 8.2 Layers

| Layer | Source | How |
|---|---|---|
| Base map tiles | OpenStreetMap | Leaflet + OSM tiles (fine for demo; for production use a tile provider or self-host, per the OSM tile usage policy) |
| Roads, POIs (schools, universities, markets, offices) | OSM via **Overpass API** | One-time export for the study area, saved as GeoJSON |
| Cafés, tea shops, bubble-tea shops | **Our field mapping** | Team visits every shop in the study area |
| Customer counts | **Our field counts** | 5+ cafés × 3 time slots × 3 days |
| Events | Our calendar | Paydays, power-cut schedule, hot days, rain, exams |

### 8.3 Field mapping form (per shop)
Use a free offline form tool with GPS (e.g. **KoboToolbox** or **ODK Collect**).

| Field | Example |
|---|---|
| shop_id | `MDY-C-0042` |
| type | café / tea shop / bubble tea / bakery-café |
| GPS location | auto |
| main drink price (Ks) | latte 3,500 · tea 800 |
| cheapest drink (Ks) | 1,500 |
| seats | 30 |
| generator / solar / none | generator |
| wifi | yes |
| aircon | yes |
| opening hours | 7:00–22:00 |
| main customers (observed) | students / workers / families |
| busy level at visit (1–5) | 4 |
| photo (with permission) | optional |
| notes | "near university gate" |

**Rules:** ask permission before photos; record only public business information; no personal data about staff or customers.

### 8.4 Giving back to OSM (ecosystem point)
- After the hackathon, we can contribute missing cafés to OpenStreetMap **using only our own field observations**, following OSM community guidelines.
- **Never copy data from Google Maps into OSM** (not allowed by either side).
- Pitch angle: "We improved the open map of Mandalay for everyone."

### 8.5 Future: Google Maps comparison
When billing is possible:
1. **Coverage study:** compare our field map vs Google listings in the same area (how many cafés each source has, how many are missing/closed).
2. **Competitor insight feature:** for a user's shop, show nearby Google-listed competitors with rating and review counts (displayed on a Google map, respecting Google's caching and display terms).
3. **Review sentiment:** run our Burmese sentiment model on reviews (within the terms) to show what customers love/hate about competitors.
4. Keep **our field data as the core** (generator, real prices, seats — things Google doesn't have).

---

## 9. Simulation Engine

### 9.1 Persona (agent) design
**Fixed traits** (from survey distributions): age, gender, occupation, township, income type, income, payday, price sensitivity, social, novelty, needs (wifi, aircon), transport, taste, friends network.

**Daily state** (changes every day): wallet, days to next income, mood, stress, energy, social plans, habits per shop, memories (with feelings and dates), awareness of shops.

### 9.2 Daily loop
```
06:00 Wake up
  - money: income received? (payday / daily wage / allowance), bills, emergencies
  - mood: drift to personal baseline + yesterday's events
  - random life events (exam, sickness, guests, bonus)
07:00–21:00 Time slots (morning / lunch / afternoon / evening)
  - where am I? (home / school / work)
  - want a drink? which options do I know nearby?
  - decision → fast brain (normal day) or decision brain (interesting day)
  - experience → satisfaction → memory → mood
22:00 End of day
  - tell friends (word of mouth, positive or negative)
  - update habits; old memories fade
```

### 9.3 Mandalay events calendar (30 days)
| Event | Default in MVP | User can change |
|---|---|---|
| Salary payday | day 30/1 | yes |
| Daily wages | every day (varies) | — |
| Power cuts | schedule based on recent local pattern (team records) | yes |
| Hot days | hot-season profile | yes |
| Rain days | season profile | yes |
| Exam week | 1 week for students | yes |
| Festival | optional | yes |
| Inflation shock | off by default | yes |

### 9.4 Outputs (KPIs)
| KPI | Shown as |
|---|---|
| Daily customers | range (P10–P90) + most likely |
| Monthly revenue | range |
| Monthly profit | range + traffic light |
| Break-even | customers/day needed vs expected |
| Customer mix | students / workers / others |
| Lost customers | % aware but didn't buy + top reasons |
| Sensitivity | which factor changes profit the most (price, generator, location, wifi…) |
| Power-cut effect | customers on power-cut days vs normal days |
| Confidence | "how sure we are" + data size behind it |

### 9.5 Monte Carlo
- 20–50 runs with different random seeds (fast brain) → percentile ranges.
- The heavy decision brain is used to calibrate, not repeated 50 times.

---

## 10. UI / UX Plan (main focus)

### 10.1 Design principles
1. **Burmese-first** — every screen in Burmese by default; English toggle.
2. **Answer the owner's real question first:** "Will I make money?" → traffic light at the top.
3. **Show, don't claim** — every number has a "where does this come from?" link.
4. **Ranges, not promises** — always "between X and Y", with a simple confidence label.
5. **Big, simple, mobile-first** — owners use phones; large text; Ks formatted clearly (e.g. 3,500 Ks).
6. **Owner knowledge is respected** — every assumption is editable ("Your experience says…").
7. **Low bandwidth** — works on slow mobile data; offline demo mode.
8. **Printable** — a clean PDF report, because many traditional owners trust paper.

### 10.2 Visual style
- Calm, professional colours (not "techy" neon); warm accent colour.
- Myanmar Unicode font (Noto Sans Myanmar / Padauk), large line height for Burmese script.
- Icons for key factors: ⚡ generator, ❄️ aircon, 📶 wifi, 🎓 students, 💼 workers.
- Traffic light: 🟢 likely profitable · 🟡 risky · 🔴 likely loss.
- Charts: simple bars and range bands; no complex charts for owners.

### 10.3 Screens

#### S1 — Home
- Headline: "Test your shop before you open it."
- Two buttons: **"Start a new shop test"** · **"Check my existing shop"** (trust entry point).
- Trust strip: "Built on **N real Mandalay people's decisions** · **M cafés field-checked**" (live numbers from the tracker).
- Language toggle, short 30-second explainer video/animation.

#### S2 — Shop Setup Wizard (5 short steps)
1. Shop type & concept (café / bubble tea / tea-café; target customers)
2. Location (tap on map or search landmark)
3. Prices & menu (main drink price, cheapest drink, sizes)
4. Facilities (seats, generator/solar/none, wifi, aircon, hours)
5. Costs (rent, staff, cost per cup, start-up cost) — with **typical Mandalay ranges** as hints
- Progress bar, "Save draft", examples on every field.
- Later: Burmese free-text or voice input that fills the wizard.

#### S3 — Map & Competition
- Leaflet map with OSM base + our field-checked shops.
- Pins coloured by type; filter (generator, wifi, price range).
- Tap a competitor → card: price, seats, generator, wifi, busy level, "last checked on [date]".
- Circle showing walking/motorbike distance zones.
- "Data source: team field check, [date]" label.

#### S4 — Assumptions ("Your experience")
- Sliders/inputs: rent, staff cost, cost per cup, marketing, opening month, power-cut frequency.
- Each has: default value, source, and **"I know better" override**.
- Owner notes field ("Customers here mostly come after 4 pm") → used as a scenario tag.

#### S5 — Simulation Live View
- Map with moving dots (customers) — colours: aware / visited / loyal / lost.
- Day counter (Day 1 → 30), event banners ("⚡ Power cut 2–6 pm", "💰 Payday").
- Live mini-charts: customers today, revenue so far.
- Speed control (1×, 5×, skip to results).
- For demo: replay of a pre-run simulation + instant re-runs with the fast brain.

#### S6 — Results Dashboard
Top: **traffic light + one sentence in Burmese** ("Likely profitable from month 2 if price is 3,000 Ks").

Cards:
- Profit range (month 1–3) with range band chart
- Break-even: needed vs expected customers/day
- Customer mix (students / workers / others)
- "Why people didn't buy" — top 3 reasons with % and real quote
- Power-cut impact
- Confidence meter + "based on N real decisions, M field-checked shops"

#### S7 — What-If Compare
- Side-by-side scenarios (A / B / C): change price, location, generator → solar, wifi, aircon, seats.
- Difference highlighted: "+18% customers, +240,000 Ks profit (range …)".
- Sensitivity chart: "What changes your profit most?" (tornado-style, simple bars).

#### S8 — Customer Voices
- List of synthetic customers grouped by segment.
- Tap one → profile card + chat in Burmese ("Why didn't you come back?").
- Every answer shows: **"Based on N real answers from people like this"** (link to anonymised quotes).
- Filter: lost customers / loyal customers / price-sensitive.

#### S9 — Evidence & Trust Page
- Data sources with counts and dates (survey N, field shops M, counts K).
- Model accuracy on real held-out decisions (real numbers only).
- Validation vs real café counts (chart).
- Assumptions list and limitations, in plain Burmese.
- "How it works" diagram (simple).

#### S10 — Report (PDF, Burmese)
- 1-page summary + 2 pages detail: result, what-ifs, reasons, recommendations, assumptions, data sources.
- Print-friendly, logo, date, scenario ID.
- "▶ Listen" button (stretch: text-to-speech).

#### S11 — Check My Existing Shop (trust feature)
- Owner enters their real shop + rough real sales.
- We simulate their shop and compare with their real numbers → "We were within X%".
- If close: trust ↑. If not: we learn and recalibrate (data flywheel).

#### S12 — Admin / Data (team only)
- Survey tracker (live), balance check, data quality alerts.
- Field mapping progress map.
- Model versions and accuracy history.

### 10.4 UI user-testing plan
- Test the clickable prototype with **3 young founders + 3 traditional owners** (tea-shop/café owners).
- Tasks: set up a shop, find the profit range, explain one reason customers didn't buy, compare two scenarios.
- Measure: time to complete, confusion points, "would you trust this? (1–5)", "would you pay?".
- Use their quotes in the pitch (with permission).

### 10.5 MVP UI priority
| Priority | Screens |
|---|---|
| Must (demo) | S1, S2, S3, S5, S6, S7, S9 |
| Should | S8, S10 |
| Could | S11, S4 (advanced), S12, voice |

---

## 11. Earning Trust from Traditional Business Owners

> Traditional owners have low trust in AI. Our design is built so they never have to "believe in AI" — they can **check** everything.

### 11.1 The Trust Ladder
| Step | What we do | What the owner feels |
|---|---|---|
| 1. Speak their language | Burmese-first, Ks, local place names, local terms | "This is made for us" |
| 2. Respect experience | Every assumption editable; their knowledge overrides defaults | "It listens to me" |
| 3. Show the source | Every number links to its data source (N people, M shops) | "It's not made up" |
| 4. Show uncertainty | Ranges and confidence, never one magic number | "It's honest" |
| 5. Explain why | Reasons with real customer quotes | "I understand it" |
| 6. Prove on their own shop | "Check my existing shop" — compare with their real sales | "It knows my business" |
| 7. Advisor, not boss | "The tool advises; you decide." | "I'm in control" |
| 8. Privacy | Their data stays private; never shared or sold | "My business is safe" |
| 9. Paper + people | Printable report; face-to-face explanation through trusted local partners | "I can show this to my family/partners" |
| 10. Track record | Public validation results grow over time | "Others trust it too" |

### 11.2 Language to use (and avoid)
| Avoid | Use |
|---|---|
| "AI predicts your future" | "A practice run of your shop with real local data" |
| "Our AI knows best" | "Your experience + our data" |
| "Guaranteed profit" | "Likely range, with reasons" |
| "Neural network, LLM, fine-tuning" | "Learned from N real Mandalay people's choices" |

### 11.3 Trust-building go-to-market
- **First report free**, or **pay only if useful** for traditional owners.
- Partner with **local business associations**, chambers of commerce, and trusted suppliers (coffee bean / equipment suppliers) as introducers.
- Short **in-person demo** sessions at markets or association meetings.
- Case studies from early pilot shops (with permission).

---

## 12. MVP Build Plan & Timeline

> Dates are relative (Week 1 = week of 2026-12-07). Adjust to the hackathon date.

| Week | Data | Brains | Simulation | UI | Pitch/Business |
|---|---|---|---|---|---|
| **1** | Survey running; field-mapping form ready; Overpass export | Data format test (dummy rows, "Skipped 0"), then delete dummy rows | Persona + world data model | Wireframes S1–S7 | Owner interview script |
| **2** | Field mapping (all cafés in study area); survey push | Burmese voice 20-prompt test; pick voice model | Daily loop + events + fast brain (hand-set weights) | Clickable prototype; Burmese copy | 3–5 owner interviews |
| **3** | Café counts (5 cafés × 3 slots × 3 days); survey ≥ 300 rows | First decision-brain training (300 rows) | Word of mouth, habits, memory; Monte Carlo | Build S1–S3 in React | User-test prototype (6 people) |
| **4** | Survey ≥ 700 rows | Retrain; distil to fast brain; agreement test | Connect decision brain (batch) | Build S5–S7; map + charts | Draft deck v1 |
| **5** | Survey ≥ 1,200 rows | Final training; calibration; accuracy report | Validation vs café counts; tuning | Build S8–S10; Burmese report PDF | Deck v2 + demo script |
| **6** | Freeze data | Freeze models | Pre-run demo scenarios; offline mode | Polish, speed, mobile check | Rehearse ×10; Q&A drill; backup video |

**Gates:** see Section 3 targets. If the survey is behind, ship with fewer rows and **say so honestly** — honesty is part of the pitch.

### 12.1 Repo structure
```
synthetic-market/
├── data/            (raw survey exports, field data, OSM GeoJSON — not committed if private)
├── notebooks/       (Colab: training, distillation, voice test)
├── engine/          (personas, world, daily loop, Monte Carlo)
├── brains/          (decision-brain batch runner, fast brain, Burmese voice)
├── api/             (FastAPI)
├── frontend/        (React, Burmese-first)
└── docs/            (this plan, decision log, pitch)
```

---

## 13. Validation — Proof That It Is Real

| Test | How | Pitch output |
|---|---|---|
| Decision accuracy | Held-out real survey decisions the model never saw | "Predicts real choices X% of the time (vs Y% untrained)" |
| Calibration | ECE on held-out rows | "When it says 60%, it's right about 60% of the time" |
| Learning curve | Accuracy at 300 / 700 / 1,200 / 2,000 rows | "More real data → better predictions" chart |
| Fast-brain agreement | Fast brain vs decision brain on held-out situations | "Instant mode agrees with the full model X%" |
| Field validation | Simulated vs real café popularity ranking (5 cafés) | Rank match chart |
| Existing-shop check | Simulate a real shop (with owner permission) vs real sales | "Within X% of real sales" |
| Voice quality | Native-speaker ratings | "Burmese quality rated X/5 by native speakers" |

> **Rule:** only real measured numbers go on slides. If a result is weak, show it with the plan to improve — judges respect honesty.

---

## 14. Pitch: Presentation Plan to Win First Prize

### 14.1 Story hero
**U Aung (example persona), 52, owns two tea shops in Mandalay.** His children say "open a café for young people". He is ready to spend his savings — but has no way to test the idea. He doesn't trust "AI". We show how Synthetic Market lets him **test first, with his own experience plus real local data**.

*(Optional second hero: Ma Thiri, 24, wants to open her first bubble-tea/coffee shop near a university.)*

### 14.2 Slide plan (5–7 minutes)
| # | Slide | Time | Key message |
|---|---|---|---|
| 1 | Hook | 0:20 | "Opening a shop in Mandalay is a bet with your savings. What if you could test it first?" |
| 2 | Problem | 0:40 | Gut-feeling decisions; power cuts, paydays, heat; research is too expensive |
| 3 | Meet U Aung | 0:20 | Human story; traditional owner, low trust in AI |
| 4 | Solution | 0:30 | Virtual Mandalay with thousands of customers based on real people |
| 5 | **Live demo** | 2:00 | Setup → map → run → result → what-if (generator/price) → ask a customer why |
| 6 | Why it's real | 0:40 | N real decisions, M field-checked cafés, accuracy, validation chart |
| 7 | Two brains (tech) | 0:30 | Decision brain + Burmese voice; AI never invents numbers; $0 cost |
| 8 | Trust design | 0:20 | Editable assumptions, sources, ranges, "check my shop" |
| 9 | Business model | 0:30 | Free for young founders; paid for SMEs, banks, suppliers; data flywheel |
| 10 | Impact + eco | 0:20 | Fewer failed shops, saved capital, energy decisions, open data |
| 11 | Roadmap | 0:20 | 4-month Burmese AI; more categories and cities; Google comparison |
| 12 | Close | 0:10 | Team + ask + tagline |

### 14.3 Demo script (2 minutes)
1. **Setup (20 s):** "U Aung wants a café near [university zone], latte 3,500 Ks, no generator." (Pre-filled wizard.)
2. **Map (10 s):** show competitors; "We visited every café here ourselves."
3. **Run (20 s):** replay simulation; event banner "⚡ Power cut".
4. **Result (20 s):** 🟡 risky; profit range; "Customers left during power cuts."
5. **What-if (30 s):** add generator/solar + price 3,000 Ks → 🟢; show the difference.
6. **Customer voice (20 s):** ask "Why didn't you come?" → Burmese answer "based on 14 real answers".

**Wow moment:** the power-cut insight — local, surprising and actionable (only claim it if our data shows it).

### 14.4 Lines to remember
- "Fail in simulation, succeed in reality."
- "Other AI tools imagine customers. Ours learned from real Mandalay people."
- "Your experience plus our data — you stay in control."
- "Built for $0 on free tools — so it can stay affordable for every young founder."

### 14.5 Mapping to typical judging criteria
| Criterion | How we score |
|---|---|
| Innovation | Agent-based simulation + trained decision brain + Burmese voice — new for Myanmar |
| Impact | Saves capital, reduces failed businesses, youth entrepreneurship, energy choices |
| Technical depth | Fine-tuned model, calibration, distillation, Monte Carlo, validation |
| Feasibility | Working MVP, real data, $0 cost, clear roadmap |
| Presentation | Human story, live demo, honest evidence |
| Scalability | Same engine for any category/city; data flywheel |

---

## 15. Selling Points

### 15.1 For young founders
- Test before spending savings.
- Find the right price, location and facilities.
- Free to start; easy Burmese interface.

### 15.2 For traditional business owners
- Your experience + real local data; you control every assumption.
- See risk **before** investing in a new branch or concept.
- Printable Burmese report you can discuss with family and partners.
- Private: your business data is never shared.

### 15.3 For partners (banks, MFIs, suppliers, associations)
- Banks/MFIs: a structured view of a loan applicant's business plan risk.
- Coffee/equipment suppliers: help customers succeed → more long-term buyers.
- Associations/NGOs/youth programmes: tool to support members and trainees.

### 15.4 Unique selling points (one line each)
1. **Trained on real Mandalay decisions**, not generic internet data.
2. **Built around local reality** — power cuts, paydays, heat, tea-shop competition.
3. **Honest output** — ranges, confidence, sources.
4. **Burmese-first** — UI, report, customer voices.
5. **Field-checked café map** — data nobody else has.
6. **$0 AI cost** — local open models, affordable forever.
7. **Gets smarter with every user** (data flywheel).

---

## 16. Business Model

### 16.1 Customer segments
| Segment | Need | Pays? |
|---|---|---|
| Young founders | Test first shop idea | Free / low price |
| Traditional SME owners | New branch, new concept, price change | Per report / pay-if-useful |
| Café chains / franchises | Next branch location, menu pricing | Subscription |
| Banks & microfinance | Loan applicant business-plan checks | License / per check |
| Suppliers & distributors (coffee, equipment) | Help customers succeed; product launches | Partnership / sponsorship |
| NGOs, youth & entrepreneurship programmes | Train founders, reduce failure | Programme license |

### 16.2 Pricing (to validate with interviews — placeholders)
| Plan | For | Includes | Price |
|---|---|---|---|
| Free | Young founders | 1 simulation/month, basic result | 0 Ks |
| Pro report | SMEs | Full report, what-ifs, Burmese PDF | `TBD` Ks |
| Business | Owners with multiple shops | Multiple scenarios, existing-shop check | `TBD` Ks/month |
| Partner | Banks, suppliers, programmes | Bulk checks, dashboards, training | `TBD` |

**Trust-friendly pricing:** first report free; "pay only if useful" for traditional owners in the pilot.

### 16.3 Costs
| Item | MVP | Growth |
|---|---|---|
| AI (open models, local/Colab) | $0 | Small GPU rental when volume grows |
| Hosting (Railway) | Already paid | Scales with users |
| Data collection (survey, field) | Team time | Paid field collectors / partners |
| Maps | OSM $0 | Google (optional, later) |

### 16.4 Moat — data flywheel
```
More users → more real data (decisions, shop checks, real sales)
     → better calibrated Mandalay model → more accurate results
     → more trust → more users
```
Our long-term asset is the **Myanmar consumer-behaviour dataset + Burmese decision model** — hard for any outsider to copy.

---

## 17. Business & Economic Impact

| Who | Effect |
|---|---|
| Young founders | Less savings lost to untested ideas; better-designed first shops |
| Traditional owners | Safer expansion and modernisation; better pricing decisions |
| Employees | Shops that survive longer keep jobs longer |
| Families | Household savings protected |
| Landlords | Fewer short-lived tenants |
| Suppliers | Customers that survive → stable demand |
| Banks/MFIs | Better-informed lending → fewer bad loans |
| Local economy | More successful small businesses; data-driven culture |
| Women & youth | Accessible tool (free, Burmese, mobile) lowers the barrier to start |
| Public knowledge | Anonymised "Mandalay consumer insights" summary shared openly (e.g. yearly) |

**Impact metrics to track (pilot):** number of simulations run, decisions changed after simulation, pilot shops' survival and sales vs plan, user trust score, money not wasted on avoided bad decisions (self-reported).

---

## 18. Eco Side — Environment & Ecosystem

### 18.1 Environment ("green")
| Point | How Synthetic Market helps |
|---|---|
| **Energy choice simulation** | What-if: no backup vs **diesel generator vs solar + battery** — customers gained on power-cut days vs running costs; helps owners see when solar pays off (owner enters local fuel/solar costs) |
| Less waste from failed shops | Fewer failed shops → less wasted renovation materials, equipment and stock |
| Low-energy AI | Small open models running on a laptop or free shared GPU — no large data-centre usage per user |
| Smarter stock | Expected daily customers → less over-ordering of milk and perishables |
| Green options what-if (future) | Reusable cup discount, local beans, solar — show customer and cost effect |

### 18.2 Ecosystem ("community")
| Partner | Value exchange |
|---|---|
| **burmese.ai** (Burmese open AI) | We use/test their model and share feedback; possible collaboration on Burmese business language |
| OpenStreetMap community | We contribute field-verified café data back to the open map |
| Universities | Survey distribution; student researchers; internships |
| Business associations / chambers | Trusted access to traditional owners; workshops |
| Coffee and equipment suppliers | Introductions to new shop owners; sponsorship |
| Banks / MFIs | Pilot for loan-plan checks |
| Youth & entrepreneurship programmes | Free tool for trainees |

---

## 19. Competition

| Alternative | Strength | Weakness | Our edge |
|---|---|---|---|
| Gut feeling / asking friends | Free, familiar | No data, biased | Real data + structure |
| Market research firms | Professional | Expensive, slow, not for small shops | Affordable, fast, local |
| Generic AI chatbots | Easy to use | Don't know Mandalay; can invent facts | Local data, no invented numbers |
| Google Maps browsing | Shows competitors | No demand or profit insight | Simulation of real customer behaviour |
| Global simulation / analytics tools | Powerful | Built for big companies and other markets | Built for Myanmar SMEs, Burmese-first |

---

## 20. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Survey too small or unbalanced | Weak model | Push distribution (universities, groups); balance randomiser; honest reporting |
| Survey answers ≠ real behaviour | Bias | Validate with café counts and existing-shop checks; recalibrate |
| Decision model needs GPU | Demo risk | Fast brain (distilled) on CPU; pre-run scenarios |
| Colab disconnects | Lost training | Checkpoints to Drive every 10 steps; Kaggle backup |
| Burmese voice quality weak | Looks unprofessional | Template-first; human-reviewed key sentences; pick best model by test |
| License uncertainty (burmese.ai) | Legal risk later | Apache-2.0 base for product; ask burmese.ai to confirm |
| OSM data gaps | Missing competitors | Full field mapping of study area |
| Venue internet down | Demo failure | Fully offline demo + backup video |
| Over-claiming accuracy | Lose trust | Only real numbers; show limitations |
| Privacy concerns | Trust | Anonymous data, consent, clear privacy statement |
| Owners don't trust AI | Low adoption | Trust Ladder (Section 11), pay-if-useful, partners |

---

## 21. Judge Q&A Bank

| Question | Answer (short) |
|---|---|
| How accurate is it? | On real held-out decisions: X%. Vs real café counts: [result]. We show ranges, not promises. |
| Isn't this just AI guessing? | No — the decision brain is trained on N real Mandalay decisions; numbers come from a transparent engine; the AI only explains. |
| Why would people answer the survey honestly? | Anonymous, short, attention checks, and we validate against real café counts. |
| Why not just use ChatGPT/Claude? | Generic models don't know Mandalay behaviour and can invent numbers. Ours is trained on local data, calibrated, and runs at $0. |
| How do you handle power cuts? | Power cuts are an event in the simulation; agents' decisions change (survey shows how). Owners can test generator/solar. |
| What if the owner knows better? | Every assumption is editable — their experience overrides defaults. |
| How do you make money? | Free for young founders; paid reports for SMEs; partners (banks, suppliers, programmes). |
| Can it scale beyond coffee shops? | Same engine; new category = new survey questions + field data. Next: tea shops, bubble tea, restaurants, mini-marts. |
| Why Mandalay first? | Our team is here, we can field-check every café, and it's under-served. |
| What about Google Maps? | Not used in MVP; we built our own field map (data Google doesn't have). Google comparison is on the roadmap. |
| Privacy? | No names/phones; consent; owners' data never shared. |
| What did you build in the hackathon vs before? | [Answer honestly per hackathon rules.] |
| What's next in 4 months? | Our own Burmese business-language model + bigger dataset + pilots with real shops. |
| Biggest risk? | Data size and survey bias — mitigated by validation and the data flywheel. |

---

## 22. 4-Month Burmese AI Training Plan

> Goal by **April 2027**: **"Mandalay Consumer Model v1"** — our own Burmese decision brain + Burmese business voice, trained on real local data.

| Month | Period | Focus | Deliverables |
|---|---|---|---|
| **1** | Dec 2026 – Jan 2027 | **Burmese data foundation** | Clean corpus: survey "why" answers, owner-interview transcripts, business glossary (Ks, townships, café terms); Zawgyi→Unicode pipeline; **Burmese evaluation set** (200 prompts) with native-speaker rating guide; tokenizer analysis (incl. burmese.ai tokenizer tool) |
| **2** | Jan – Feb 2027 | **Burmese voice v1** | LoRA fine-tune of an Apache-2.0 base (Qwen3.5 / Gemma 4) on report-style + interview-style Burmese; human evaluation vs base and vs burmese.ai; voice model card |
| **3** | Feb – Mar 2027 | **Decision brain v2** | Bigger survey (target 3,000–5,000 rows, more segments); **bilingual state** (Burmese + English); re-distil fast brain; TTS pilot (read report aloud) |
| **4** | Mar – Apr 2027 | **Integration + pilot** | Mandalay Consumer Model v1 release (internal); evaluation report; pilot with 5–10 real shops; "check my existing shop" results; partnership talks (burmese.ai, associations, suppliers) |

**Data targets (4 months):** 3,000–5,000 decision rows · 50+ owner interviews · 200-prompt Burmese eval set · 100+ field-checked shops.

**Compute:** free Colab/Kaggle; apply for academic/startup GPU credits; rent GPU only if prize/grant money is available.

**Success criteria:** decision accuracy improves over the hackathon version on the same held-out set; Burmese voice rated better than base by native speakers; at least 3 pilot shops report useful decisions.

---

## 23. Future Roadmap

| Horizon | Big points |
|---|---|
| **0–4 months** | Burmese AI v1 (Section 22); pilots in Mandalay; existing-shop checks; voice (TTS) |
| **4–12 months** | More categories (tea shop, bubble tea, bakery, restaurant, mini-mart); **Yangon**; **Google Maps comparison** (coverage + competitor ratings); bank/MFI pilot; supplier partnerships; mobile app |
| **1–2 years** | Myanmar consumer-intelligence platform; real-sales integration (POS/payment data with consent) for continuous calibration; city-level demand maps; franchise/location planning product |
| **2–3 years** | Burmese foundation model for business decisions (with partners); expansion to similar markets (other Southeast Asian cities); public "Myanmar Consumer Insights" index |

---

## 24. Team Roles

| Role | Owns |
|---|---|
| Data lead | Survey bot, tracker, quality checks, field mapping, café counts |
| ML lead | Decision brain training, calibration, distillation, voice test |
| Simulation/backend | Engine, Monte Carlo, API, Railway |
| Frontend/UI lead | Screens, Burmese UI, map, charts, PDF report |
| Business/pitch lead | Owner interviews, business model, deck, Q&A, partners |

*(One person can hold two roles; assign names here.)*

---

## 25. Demo-Day Checklist

- [ ] Offline mode tested (no internet): app, map tiles cached, pre-run results, fast brain
- [ ] Backup screen-recorded demo video
- [ ] Two laptops with the demo installed; chargers; adapters
- [ ] Pre-filled U Aung scenario + 2 what-ifs ready
- [ ] Evidence slide with real numbers (survey N, shops M, accuracy, validation)
- [ ] Burmese text checked by native speakers
- [ ] Deck exported to PDF + on USB
- [ ] Q&A rehearsal (Section 21) with timer
- [ ] Each team member knows their 1-line role answer
- [ ] Printed 1-page Burmese report for judges (traditional-owner touch)

---

## 26. Open Decisions (still to make)

| ID | Decision | Options | Owner | Deadline |
|---|---|---|---|---|
| O-01 | Exact study area boundary | Downtown zone + which university zone? | Data lead | Week 1 |
| O-02 | Burmese voice model | burmese.ai vs Qwen3.5 4B (vs Gemma 4 E4B) | ML lead | Week 2 (after test) |
| O-03 | Survey cut-off date for final training | — | Data lead | Week 5 |
| O-04 | Field form tool | KoboToolbox vs ODK Collect vs simple form | Data lead | Week 1 |
| O-05 | Final brand name (Burmese-friendly) | — | Business lead | Week 4 |
| O-06 | Pricing numbers | From owner interviews | Business lead | Week 5 |
| O-07 | TTS in demo? | MMS-TTS demo vs skip | ML lead | Week 4 |
| O-08 | Contact burmese.ai for license/partnership | Yes / when | Business lead | Week 2 |
| O-09 | Hackathon date & submission rules | — | All | Now |
| O-10 | Which real shop for "check my existing shop" demo | Own tea business / partner café | Business lead | Week 3 |

---

*End of document. Keep the Decision Log and Survey Tracker updated — they are the team's single source of truth.*
