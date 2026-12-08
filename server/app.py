"""Small Railway API for the live demo.

Browser talks only to this process. Colab registers its own URL.
Until a brain is registered, /api/decide uses the fast scorer and says so.
"""

from __future__ import annotations

import json
import math
import os
import re
import time
from pathlib import Path

import httpx
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

# def load_env_file(path: Path) -> None:
#     """Read KEY=VALUE lines from server/.env for local runs. Real environment variables win."""
#     if not path.exists():
#         return
#     for line in path.read_text(encoding="utf-8").splitlines():
#         line = line.strip()
#         if not line or line.startswith("#") or "=" not in line:
#             continue
#         key, value = line.split("=", 1)
#         os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


# load_env_file(Path(__file__).resolve().parent / ".env")

SECRET = os.environ.get("BRAIN_SECRET", "dev-secret")
# Seconds to wait for Colab per batch. 60 agents x ~0.5 s needs more than 20 s.
BRAIN_TIMEOUT = float(os.environ.get("BRAIN_TIMEOUT", "60"))
DATA = Path(os.environ.get("RUN_DIR", Path(__file__).resolve().parent / "data"))
DATA.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Synthetic Market")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

brain = {"url": None, "last_seen": 0.0, "model": "Qwen3.5-4B"}


class RegisterIn(BaseModel):
    url: str
    model: str = "Qwen3.5-4B"


class DecideItem(BaseModel):
    id: str
    state: str
    questions: str


class DecideIn(BaseModel):
    slot: str
    items: list[DecideItem]


def brain_online() -> bool:
    return bool(brain["url"]) and (time.time() - float(brain["last_seen"])) < 45


def softmax(scores: dict[str, float]) -> dict[str, float]:
    if not scores:
        return {}
    top = max(scores.values())
    exps = {key: math.exp(value - top) for key, value in scores.items()}
    total = sum(exps.values()) or 1
    return {key: round(value / total, 3) for key, value in exps.items()}


def fast_scores(state: str, questions: str) -> dict[str, float]:
    wallet_match = re.search(r"Wallet: (\d+)", state)
    wallet = int(wallet_match.group(1)) if wallet_match else 10000
    cut = bool(re.search(r"Power cut: (now|all_day)", state))
    exam = "Exam week: True" in state
    criteria = json.loads(questions)["where"]["criteria"]
    scores: dict[str, float] = {}
    for key, desc in criteria.items():
        score = 0.2
        stops_match = re.search(r"Stops today: (\d+)", state)
        stops = int(stops_match.group(1)) if stops_match else 0
        if key == "home":
            score += 1.1 if wallet < 8000 else 0.2
            if cut:
                score -= 0.2
            if stops > 0:
                score += 0.55
        else:
            price_match = re.search(r"(\d+) Ks", desc)
            price = int(price_match.group(1)) if price_match else 0
            dist_match = re.search(r"(\d+) m away", desc)
            meters_away = int(dist_match.group(1)) if dist_match else 400
            if price > wallet:
                score -= 2.4
            score -= price / 5000
            score -= meters_away / 2500
            powered = "generator" in desc
            if cut and powered:
                score += 1.7
            if cut and "no special features" in desc:
                score -= 1.3
            if exam and "wifi" in desc:
                score += 0.7
            if stops > 0:
                score -= 0.35
        scores[key] = score
    return softmax(scores)


def _num(pattern: str, text: str, default: float) -> float:
    match = re.search(pattern, text)
    return float(match.group(1)) if match else default


def fast_friends(state: str) -> float:
    """Fast-brain guess for "with_friends" (same rule as web/src/sim/client.ts)."""
    social = _num(r"social (\d)/5", state, 3)
    invite = 0.2 if "Social event: friend_invite" in state else 0.0
    return round(min(0.9, max(0.05, 0.12 + 0.13 * (social - 1) + invite)), 3)


def fast_spend(state: str) -> dict[str, float]:
    """Fast-brain guess for "spend" levels 0-3 (same rule as web/src/sim/client.ts)."""
    wallet = _num(r"Wallet: (\d+)", state, 10000)
    weekly = _num(r"Spends about (\d+) Ks a week", state, 20000)
    visits = _num(r"visits cafés (\d+) times", state, 2) + _num(r"tea shops (\d+) times", state, 2)
    per_outing = weekly / max(1.0, visits)
    center = 1 if per_outing < 5000 else 2 if per_outing <= 10000 else 3
    if wallet < 5000:
        center = 1
    raw = {"0": 0.1}
    for level in (1, 2, 3):
        raw[str(level)] = 0.6 if level == center else 0.15 if abs(level - center) == 1 else 0.03
    total = sum(raw.values())
    return {key: round(value / total, 3) for key, value in raw.items()}


def save_run(payload: dict) -> None:
    path = DATA / "today.jsonl"
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(payload, ensure_ascii=False) + "\n")


def read_run(name: str) -> list[dict]:
    path = DATA / f"{name}.jsonl"
    if not path.exists():
        return []
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            rows.append(json.loads(line))
    return rows


@app.get("/api/status")
def status() -> dict:
    online = brain_online()
    return {
        "mode": "qwen" if online else "fast",
        "model": brain["model"] if online else "fast-brain",
        "gpu": online,
        "label": "Qwen 4B online · GPU" if online else "fast brain",
    }


@app.post("/api/register")
def register(body: RegisterIn, x_brain_secret: str = Header(default="")) -> dict:
    if x_brain_secret != SECRET:
        raise HTTPException(status_code=401, detail="bad secret")
    brain["url"] = body.url.rstrip("/")
    brain["model"] = body.model
    brain["last_seen"] = time.time()
    return {"ok": True}


@app.post("/api/decide")
def decide(body: DecideIn) -> dict:
    started = time.time()
    mode = "fast"
    model = "fast-brain"
    answers = []

    if brain_online():
        try:
            with httpx.Client(timeout=BRAIN_TIMEOUT) as client:
                remote = client.post(
                    f"{brain['url']}/decide",
                    json=body.model_dump(),
                    headers={"x-brain-secret": SECRET},
                )
                remote.raise_for_status()
                data = remote.json()
                answers = data.get("answers", [])
                mode = "qwen"
                model = data.get("model", brain["model"])
        except (httpx.HTTPError, ValueError):
            answers = []

    if not answers:
        mode = "fast"
        model = "fast-brain"
        answers = [
            {
                "id": item.id,
                "probabilities": fast_scores(item.state, item.questions),
                "with_friends": fast_friends(item.state),
                "spend": fast_spend(item.state),
                "elapsed_ms": 4,
            }
            for item in body.items
        ]

    payload = {
        "brain": mode,
        "model": model,
        "elapsed_ms": round((time.time() - started) * 1000),
        "slot": body.slot,
        "saved_at": time.time(),
        "answers": answers,
    }
    save_run(payload)
    return payload


@app.get("/api/run/today")
def run_today() -> dict:
    return {"id": "today", "batches": read_run("today")}


@app.get("/api/run/{run_id}")
def run_by_id(run_id: str) -> dict:
    if not re.fullmatch(r"[A-Za-z0-9_-]+", run_id):
        raise HTTPException(status_code=400, detail="bad id")
    return {"id": run_id, "batches": read_run(run_id)}


DIST = Path(__file__).resolve().parents[1] / "web" / "dist"
if DIST.exists():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="site")
