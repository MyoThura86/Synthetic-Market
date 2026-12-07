from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path


SPEND_LEVELS = ["0", "1", "2", "3"]


def _read_respondents(path: Path) -> dict[str, dict]:
    with path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        return {row["respondent_id"]: row for row in reader}


def _read_scenarios_jsonl(path: Path) -> dict[str, dict]:
    scenarios: dict[str, dict] = {}
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            obj = json.loads(line)
            scenarios[obj["scenario_id"]] = obj
    return scenarios


def _to_bool_str(x: str) -> str:
    # responses.csv has "true"/"false"
    return "true" if str(x).lower() == "true" else "false"


def _option_type_label(t: str) -> str:
    return {
        "teashop": "Tea shop",
        "local_cafe": "Coffee shop",
        "premium_cafe": "Premium coffee shop",
        "bubble_tea": "Bubble tea",
        "home": "Home",
    }.get(t, t)


def _option_description(opt: dict) -> str:
    if opt.get("type") == "home":
        return "Stay home and spend nothing."

    price = int(opt.get("price_ks", 0))
    dist = int(opt.get("distance_m", 0))
    generator = bool(opt.get("generator", False))
    wifi = bool(opt.get("wifi", False))
    aircon = bool(opt.get("aircon", False))

    feats = []
    if generator:
        feats.append("generator")
    if wifi:
        feats.append("wifi")
    if aircon:
        feats.append("aircon")
    feat_text = ", ".join(feats) if feats else "no special features"

    return (
        f"{_option_type_label(opt.get('type'))}: {price} Ks, {dist} m away, has {feat_text}."
    )


def _profile_state_text(resp: dict) -> str:
    # Keep it "plain sentences" (not JSON text) to avoid warnings in downstream tooling.
    gender = resp.get("gender", "unknown")
    occupation = resp.get("occupation", "unknown")
    township = resp.get("township", "unknown")
    income_type = resp.get("income_type", "unknown")
    monthly_income_ks = resp.get("monthly_income_ks", "")
    payday = resp.get("payday", "unknown")

    drink_spend_week_ks = resp.get("drink_spend_week_ks", "")
    cafe_visits_week = resp.get("cafe_visits_week", "")
    teashop_visits_week = resp.get("teashop_visits_week", "")

    return (
        f"Profile: {resp.get('age','?')}-year-old {gender} {occupation} in {township}. "
        f"{income_type} {monthly_income_ks} Ks per month, paid {payday}. "
        f"Spends about {drink_spend_week_ks} Ks a week on drinks; "
        f"visits cafés {cafe_visits_week} times and tea shops {teashop_visits_week} times a week. "
        f"Price sensitivity {resp.get('price_sensitivity','?')}/5, social {resp.get('social','?')}/5, "
        f"likes new places {resp.get('novelty','?')}/5, "
        f"wifi importance {resp.get('needs_wifi','?')}/5, aircon importance {resp.get('needs_aircon','?')}/5. "
        f"Travels by {resp.get('transport','?')}."
    )


def _situation_state_text(sc: dict) -> str:
    day_of_month = sc.get("day_of_month")
    time_slot = sc.get("time_slot")
    wallet_ks = sc.get("wallet_ks")
    weather = sc.get("weather")
    power_cut = sc.get("power_cut")
    social_event = sc.get("social_event")
    exam_week = sc.get("exam_week")

    # Keep "Situation:" as in the example.
    return (
        f"Situation: Day {day_of_month} of the month, {time_slot}. "
        f"Wallet: {wallet_ks} Ks. Sunny/rain: {weather}. "
        f"Power cut: {power_cut}. "
        f"Social event: {social_event}. "
        f"Exam week: {bool(exam_week)}."
    )


def convert(input_dir: Path, output_path: Path, include_confidence: bool) -> None:
    respondents_path = input_dir / "respondents.csv"
    scenarios_path = input_dir / "scenarios.jsonl"
    responses_path = input_dir / "responses.csv"

    respondents = _read_respondents(respondents_path)
    scenarios = _read_scenarios_jsonl(scenarios_path)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    out_f = output_path.open("w", encoding="utf-8")

    with responses_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            scenario_id = row["scenario_id"]
            respondent_id = row["respondent_id"]

            resp_profile = respondents.get(respondent_id)
            sc = scenarios.get(scenario_id)
            if resp_profile is None or sc is None:
                continue

            where_label = row["where"]
            with_friends_label = _to_bool_str(row["with_friends"])
            spend_level = int(row["spend_level"])

            criteria_where = {opt["key"]: _option_description(opt) for opt in sc["options"]}

            questions = {
                "where": {
                    "type": "choice",
                    "instructions": f"Where does this person go this {sc.get('time_slot')}?",
                    "criteria": criteria_where,
                },
                "with_friends": {
                    "type": "noul",
                    "instructions": "This person goes with friends.",
                    "criteria": {
                        "true": "Goes with one or more friends.",
                        "false": "Goes alone or stays home alone.",
                    },
                },
                "spend": {
                    "type": "score",
                    "instructions": "How much does this person spend on this outing?",
                    "criteria": [
                        "nothing",
                        "under 5,000 Ks",
                        "5,000 to 10,000 Ks",
                        "over 10,000 Ks",
                    ],
                },
            }

            where_probs = {k: (1.0 if k == where_label else 0.0) for k in criteria_where.keys()}
            with_friends_probs = {
                "true": (1.0 if with_friends_label == "true" else 0.0),
                "false": (1.0 if with_friends_label == "false" else 0.0),
            }
            spend_probs = {lvl: (1.0 if int(lvl) == spend_level else 0.0) for lvl in SPEND_LEVELS}

            gold = {
                "where": {
                    "type": "choice",
                    "label": where_label,
                    "probabilities": where_probs,
                },
                "with_friends": {
                    "type": "noul",
                    "label": with_friends_label,
                    "noul": 1.0 if with_friends_label == "true" else 0.0,
                    "probabilities": with_friends_probs,
                },
                "spend": {
                    "type": "score",
                    "label": str(spend_level),
                    "score": float(spend_level),
                    "probabilities": spend_probs,
                },
            }

            if include_confidence:
                gold["confidence"] = 1.0

            state = _profile_state_text(resp_profile) + "\n" + _situation_state_text(sc)

            obj = {
                "state": state,
                "questions": json.dumps(questions, ensure_ascii=False),
                "gold": gold,
            }

            out_f.write(json.dumps(obj, ensure_ascii=False) + "\n")

    out_f.close()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", type=str, default="data")
    parser.add_argument("--output", type=str, default=str(Path("data") / "mandalay_decisions.jsonl"))
    parser.add_argument("--include-confidence", action="store_true", default=False)
    args = parser.parse_args()

    input_dir = Path(args.input_dir)
    output_path = Path(args.output)
    convert(input_dir=input_dir, output_path=output_path, include_confidence=args.include_confidence)


if __name__ == "__main__":
    main()

