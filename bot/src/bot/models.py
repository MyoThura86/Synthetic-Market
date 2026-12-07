from __future__ import annotations

from dataclasses import dataclass, asdict
from typing import Literal


Transport = Literal[
    "walk",
    "bicycle",
    "motorbike",
    "car",
    "bus",
    "other",
]


@dataclass(frozen=True)
class RespondentProfile:
    respondent_id: str
    age: int
    gender: str
    occupation: str
    township: str
    income_type: str
    monthly_income_ks: int
    payday: str
    drink_spend_week_ks: int
    cafe_visits_week: int
    teashop_visits_week: int
    price_sensitivity: int
    social: int
    novelty: int
    needs_wifi: int
    needs_aircon: int
    transport: str
    consent: bool
    created_at: str  # ISO datetime string

    def to_row_dict(self) -> dict:
        row = asdict(self)
        # CSV wants lowercase bool-like strings
        row["consent"] = "true" if self.consent else "false"
        return row


@dataclass(frozen=True)
class ScenarioOption:
    key: str
    type: str
    price_ks: int
    distance_m: int
    generator: bool
    wifi: bool
    aircon: bool

    def to_dict(self) -> dict:
        return {
            "key": self.key,
            "type": self.type,
            "price_ks": self.price_ks,
            "distance_m": self.distance_m,
            "generator": self.generator,
            "wifi": self.wifi,
            "aircon": self.aircon,
        }


@dataclass(frozen=True)
class Scenario:
    scenario_id: str
    respondent_id: str
    day_of_month: int
    wallet_ks: int
    temperature_c: int
    weather: str
    power_cut: str
    time_slot: str
    social_event: str
    exam_week: bool
    options: list[ScenarioOption]

    def to_jsonl_dict(self) -> dict:
        return {
            "scenario_id": self.scenario_id,
            "respondent_id": self.respondent_id,
            "day_of_month": self.day_of_month,
            "wallet_ks": self.wallet_ks,
            "temperature_c": self.temperature_c,
            "weather": self.weather,
            "power_cut": self.power_cut,
            "time_slot": self.time_slot,
            "social_event": self.social_event,
            "exam_week": self.exam_week,
            "options": [o.to_dict() for o in self.options],
        }


@dataclass(frozen=True)
class ScenarioResponse:
    scenario_id: str
    respondent_id: str
    where: str  # option key
    with_friends: bool
    spend_level: int  # 0-3
    reason_text: str
    answer_seconds: int

    def to_row_dict(self) -> dict:
        return {
            "scenario_id": self.scenario_id,
            "respondent_id": self.respondent_id,
            "where": self.where,
            "with_friends": "true" if self.with_friends else "false",
            "spend_level": self.spend_level,
            "reason_text": self.reason_text,
            "answer_seconds": self.answer_seconds,
        }

