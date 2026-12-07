from __future__ import annotations

import csv
import json
import os
from dataclasses import asdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .models import RespondentProfile, Scenario, ScenarioResponse


RESPONDENTS_COLUMNS = [
    "respondent_id",
    "age",
    "gender",
    "occupation",
    "township",
    "income_type",
    "monthly_income_ks",
    "payday",
    "drink_spend_week_ks",
    "cafe_visits_week",
    "teashop_visits_week",
    "price_sensitivity",
    "social",
    "novelty",
    "needs_wifi",
    "needs_aircon",
    "transport",
    "consent",
    "created_at",
]

RESPONSES_COLUMNS = [
    "scenario_id",
    "respondent_id",
    "where",
    "with_friends",
    "spend_level",
    "reason_text",
    "answer_seconds",
]


def _utc_iso_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


class Persistence:
    """
    File-based persistence:
    - session state: data/sessions/{telegram_user_id}.json
    - output datasets: data/respondents.csv, data/scenarios.jsonl, data/responses.csv
    """

    def __init__(self, data_dir: str | Path):
        self.data_dir = Path(data_dir)
        self.sessions_dir = self.data_dir / "sessions"

        self.respondents_csv = self.data_dir / "respondents.csv"
        self.scenarios_jsonl = self.data_dir / "scenarios.jsonl"
        self.responses_csv = self.data_dir / "responses.csv"
        self.counters_path = self.data_dir / "id_counters.json"

        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.sessions_dir.mkdir(parents=True, exist_ok=True)

        self._counters = self._load_counters()

    def _load_counters(self) -> dict[str, int]:
        if not self.counters_path.exists():
            return {"respondent_seq": 1, "scenario_seq": 1}
        return json.loads(self.counters_path.read_text(encoding="utf-8"))

    def _save_counters(self) -> None:
        self.counters_path.write_text(
            json.dumps(self._counters, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def next_respondent_id(self) -> str:
        seq = int(self._counters["respondent_seq"])
        self._counters["respondent_seq"] = seq + 1
        self._save_counters()
        return f"R{seq:04d}"

    def next_scenario_id(self) -> str:
        seq = int(self._counters["scenario_seq"])
        self._counters["scenario_seq"] = seq + 1
        self._save_counters()
        return f"S{seq:06d}"

    def session_path(self, telegram_user_id: str) -> Path:
        return self.sessions_dir / f"{telegram_user_id}.json"

    def load_session(self, telegram_user_id: str) -> dict[str, Any] | None:
        path = self.session_path(telegram_user_id)
        if not path.exists():
            return None
        return json.loads(path.read_text(encoding="utf-8"))

    def save_session(self, telegram_user_id: str, session: dict[str, Any]) -> None:
        path = self.session_path(telegram_user_id)
        path.write_text(json.dumps(session, ensure_ascii=False, indent=2), encoding="utf-8")

    def clear_session(self, telegram_user_id: str) -> None:
        path = self.session_path(telegram_user_id)
        if path.exists():
            path.unlink()

    def new_session(self, telegram_user_id: str) -> dict[str, Any]:
        return {
            "telegram_user_id": telegram_user_id,
            "status": "collecting_consent",
            "created_at": _utc_iso_now(),
            "discarded": False,
            # profile + scenarios are added as the user progresses
        }

    def append_respondent(self, profile: RespondentProfile) -> None:
        is_new = not self.respondents_csv.exists()
        with self.respondents_csv.open("a", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=RESPONDENTS_COLUMNS)
            if is_new:
                writer.writeheader()
            writer.writerow(profile.to_row_dict())

    def append_scenario(self, scenario: Scenario) -> None:
        line = json.dumps(scenario.to_jsonl_dict(), ensure_ascii=False)
        with self.scenarios_jsonl.open("a", encoding="utf-8") as f:
            f.write(line + "\n")

    def append_response(self, response: ScenarioResponse) -> None:
        is_new = not self.responses_csv.exists()
        with self.responses_csv.open("a", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=RESPONSES_COLUMNS)
            if is_new:
                writer.writeheader()
            writer.writerow(response.to_row_dict())

