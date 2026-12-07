# ကူညီ (Synthetic Market) — Status & Next Steps

> Checked on 2026-12-08 against the latest commit `ec0fb84` ("one-day live map, fast-brain API, pitch deck").
> Plans: `LIVE_DEMO_UI_PLAN.md` (what to show) · `HACKATHON_3DAY_PLAN.md` (scope + honesty) · `SYNTHETIC_MARKET_MVP_PLAN.md` (long-term vision).
> This file = **what is really built, what is missing, what to do next.**

---

## 1. Where we are (one picture)

```
 Browser ──► Railway (server/app.py + web/dist)  ──►  Colab Qwen brain
   ✅ built        ✅ API built, ❌ not deployed yet        ❌ notebook not written yet
                   ✅ fast-brain fallback works            (model files ready: mandalay_training)
```

| Part | State | Notes |
|---|---|---|
| Web app (`web/`, React + Vite + Leaflet) | ✅ Works, builds | Needed `npm install` (old Phaser packages were installed). `npm run build` passes |
| Live day engine (60 people, 4 decision times) | ✅ | `state/SimulationContext.tsx`, think-ahead batches already done |
| Training-format text (`sim/format.ts`) | ✅ **Matches the training file exactly** | Checked against `mandalay_decisions (3).jsonl`: same Profile/Situation sentences, same option keys, same 3 questions |
| Railway API (`server/app.py`) | ✅ Code done | `/api/status`, `/api/register`, `/api/decide`, `/api/run/today`, `/api/run/{id}`; fast-brain fallback; saves answers; serves the built site |
| Railway deploy | ❌ | No Dockerfile/start command yet; no volume; secret not set |
| Colab brain service | ❌ | Not in repo. Must follow the contract in §4 |
| Training data | ✅ 1,143 rows · 100 people | 12 scenarios per person = the bot's design (bot asks "#1/12 … 12/12"). Labels: home 530, cafe_b 248, premium 176, tea 139, bubble 50 |
| Model accuracy | ❌ Not measured | Must test on held-out **people** vs "always home" baseline (46%) |
| Pitch deck (`pitch/kuyi-demo.pptx`) | ✅ Draft | Speaker notes are honest (no fake numbers). `build-deck.mjs` uses a path from another PC, so it only rebuilds there |
| Telegram survey bot (`bot/`) | ✅ | Converter to training format exists |

---

## 2. What the app already does (vs our UI plan)

| Plan item (`LIVE_DEMO_UI_PLAN.md`) | In code? |
|---|---|
| Landing page "PLAN · SIMULATE · OPEN" → Start the day | ✅ (`Landing.tsx`) |
| Map of UMM area from our OSM data, shops, your shop placeable | ✅ (`MapStage.tsx`, "place your shop") |
| 60 people on a canvas, L-shaped walking | ✅ |
| Brain badge (`Qwen 4B · GPU` / `fast brain`), polls every 5 s | ✅ (`TopBar.tsx`) |
| Thinking wave: lines from deciding people to the brain | ✅ |
| Power cut 18–21: unpowered shops dark, powered lit | ✅ |
| Word-of-mouth arcs | ✅ (simple) |
| Person card: wallet, probabilities, chosen option, reason, **brain trace** | ✅ (`QuickSim.tsx`) |
| Follow camera | ✅ |
| Day report: cups, revenue, "why people didn't come" bars → highlight on map, follow-up strip, Telegram mock, print | ✅ (`Results.tsx`) |
| What-if (price / power, fast brain, before vs after) | ✅ (`WhatIf.tsx`) |
| Ask someone (fixed questions) | ✅ (`Interview.tsx`) |
| Evidence: real / demo / next | ✅ (`Evidence.tsx`) |
| Shop A pre-run vs Shop B live tabs | ⚠️ Shop A uses the **local fast brain**, not saved Qwen answers |
| Dawn intro (streets draw themselves) | ⚠️ Simple dawn card only |
| QR viewer mode for judges' phones | ❌ (nice to have) |

**UI style note:** the code uses a bold yellow / black / purple style with Bricolage Grotesque; the plan described the warm umm-map palette. Both are fine. **Pick one and keep it everywhere** (landing, app, slides). Don't spend Day 2 restyling.

---

## 3. Problems found (fix list)

| # | Problem | Why it matters | Fix |
|---|---|---|---|
| P1 | Colab does not "heartbeat" yet: Railway marks the brain offline 45 s after the last `/api/register` | Badge falls back to fast brain after 45 s | Colab must call `/api/register` again every ~20 s (that *is* the heartbeat) |
| P2 | `today.jsonl` keeps appending forever; no run id | Rehearsals and the real match run mix together | Give each "Start the day" a run id (e.g. `live-2026-12-10-0930`); save per run |
| P3 | No Railway volume | Saved Qwen answers disappear on every redeploy | Add a Railway volume, set `RUN_DIR` to it |
| P4 | `BRAIN_SECRET` defaults to `dev-secret` | Anyone could register a fake brain | Set a real secret in Railway + Colab |
| P5 | `/api/decide` has no limit | A stranger could load our GPU | Simple limit (batch size ≤ 80, a few calls per second) |
| P6 | Shop A runs the fast brain locally | Plan said "replay of saved Qwen run" | After the rehearsal, save it as run `prerun`; Shop A replays `/api/run/prerun` with badge `💾 saved` |
| P7 | What-if ignores where the user placed the shop | Before/after numbers use the default spot | Pass the shop position (small fix) |
| P8 | App sends all 5 options every time; training rows had 3–4 options | Small difference the model never saw | OK for demo; mention in Q&A, or drop 1 random far option per person |
| P9 | `web/.env` holds the Telegram bot token | Not used by the web app (not tracked by git, so not leaked) | Move it to `bot/.env`; delete from `web/` |
| P10 | `README.md` and `web/README.md` still describe the old Phaser / 30-day demo | Confusing for teammates and judges reading GitHub | Rewrite both (run, deploy, real vs demo) |
| P11 | Local Python lacks `httpx` | Server won't start on this laptop | `pip install -r server/requirements.txt` |

---

## 4. The Colab ↔ Railway contract (write the notebook to this)

The Railway code is already written, so Colab must match it exactly.

**Colab → Railway (register + heartbeat, every ~20 s)**
- `POST https://<railway-app>/api/register`
- header `x-brain-secret: <BRAIN_SECRET>`
- body `{"url": "<cloudflared https url>", "model": "Qwen3.5-4B-mandalay-v1"}`

**Railway → Colab (decide)**
- `POST <colab url>/decide`, header `x-brain-secret: <BRAIN_SECRET>`, timeout 20 s
- body `{"slot": "lunch", "items": [{"id": "p07", "state": "...", "questions": "<JSON string>"}]}`
- must return:
```json
{
  "model": "Qwen3.5-4B-mandalay-v1",
  "answers": [
    {"id": "p07", "probabilities": {"premium_cafe": 0.46, "cafe_b": 0.18, "tea_shop": 0.24, "bubble_tea": 0.0, "home": 0.12}, "elapsed_ms": 620}
  ]
}
```
- `probabilities` = the **`where`** question's probabilities from `model.predict`, keys exactly as sent.

**Notebook cells (plan, no code yet)**
1. T4 GPU · mount Drive · copy `mandalay_training/` to Drive (it is on the other device now: upload it to `MyDrive/mandalay_training`).
2. Load the trained model from that folder (same loader as the training notebook, but pointing at the saved folder, not the base model).
3. Speed test: 1 item, then a batch of 60 → write the seconds down.
4. Start the `/decide` service (with the secret check).
5. Start cloudflared tunnel → read the URL.
6. Background loop: `register` every 20 s.
7. Optional: `/health` that returns model name + GPU name.

---

## 5. Next steps (in order)

### Step 1: make the chain work end to end (today)
| Who | Task | Done when |
|---|---|---|
| B | Upload `mandalay_training` to Google Drive; write the Colab notebook to §4 | `/decide` answers a test item from Colab |
| B | Measure speed: 60 items per batch | Number written in this file (§6) |
| A/B | Railway deploy: one Dockerfile (build `web` with Node, run `uvicorn server.app:app --port $PORT`), volume for `RUN_DIR`, set `BRAIN_SECRET` | Site live on `*.up.railway.app` with `fast brain` badge |
| B | Start Colab → badge flips to `Qwen 4B · GPU` on the Railway site | ✅ the core demo works |

### Step 2: honesty numbers (today / tomorrow)
| Who | Task |
|---|---|
| D | Person-split test on the 1,143 rows: hold out ~15 people; compare model vs "always home" (46%) and vs fast brain |
| D | Put the **real** numbers on the Evidence panel (survey: 1,143 answers from 100 people; test result only if measured) |

### Step 3: fixes P1–P7 (tomorrow morning)
Run ids + volume + secret + limit, Shop A replay of saved Qwen run, what-if shop position.

### Step 4: polish for "wow at first sight" (tomorrow)
- Dawn intro: roads draw in, shops switch on, badge connects (plan §8 wow 1).
- Choose one visual style; check night scenes on a projector.
- Person hover preview (click already works).
- Rewrite READMEs.

### Step 5: rehearsal day
- Full rehearsal with Qwen → save as `prerun` (becomes Shop A + backup).
- Backup video; pitch deck final (numbers read from screen only); 5 rehearsals.
- Match morning: start Colab 2 h early; start Shop B live run.

---

## 6. Numbers to fill in (only real ones)

| Item | Value | Source |
|---|---|---|
| Survey answers | 1,143 | `mandalay_decisions (3).jsonl` |
| Survey people | 100 | same |
| Qwen speed, 1 item (T4) | _todo_ | Colab Step 1 |
| Qwen speed, batch of 60 | _todo_ | Colab Step 1 |
| Held-out accuracy (where) | _todo_ | Step 2 |
| "Always home" baseline | 46% (530 / 1,143, whole file) | recompute on the held-out people |
| Railway URL | _todo_ | Step 1 |
