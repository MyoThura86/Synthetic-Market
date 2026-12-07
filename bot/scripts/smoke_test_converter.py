from __future__ import annotations

import csv
import json
import subprocess
from pathlib import Path


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    data_dir = root / "data" / "smoke_test"
    data_dir.mkdir(parents=True, exist_ok=True)

    respondents_csv = data_dir / "respondents.csv"
    scenarios_jsonl = data_dir / "scenarios.jsonl"
    responses_csv = data_dir / "responses.csv"

    respondents_csv.write_text(
        "\n".join(
            [
                "respondent_id,age,gender,occupation,township,income_type,monthly_income_ks,payday,drink_spend_week_ks,cafe_visits_week,teashop_visits_week,price_sensitivity,social,novelty,needs_wifi,needs_aircon,transport,consent,created_at",
                "R0001,21,F,student,Chan Aye Thar San,parent_allowance,150000,end_of_month,12000,2,4,4,5,3,5,4,motorbike,true,2026-12-08T14:22:00",
            ]
        ),
        encoding="utf-8",
    )

    scenario = {
        "scenario_id": "S000001",
        "respondent_id": "R0001",
        "day_of_month": 27,
        "wallet_ks": 10000,
        "temperature_c": 38,
        "weather": "sunny",
        "power_cut": "14:00-18:00",
        "time_slot": "afternoon",
        "social_event": "friend_invite",
        "exam_week": False,
        "options": [
            {
                "key": "cafe_b",
                "type": "local_cafe",
                "price_ks": 3500,
                "distance_m": 600,
                "generator": True,
                "wifi": True,
                "aircon": False,
            },
            {
                "key": "tea_shop",
                "type": "teashop",
                "price_ks": 800,
                "distance_m": 100,
                "generator": False,
                "wifi": False,
                "aircon": False,
            },
            {
                "key": "home",
                "type": "home",
                "price_ks": 0,
                "distance_m": 0,
                "generator": False,
                "wifi": False,
                "aircon": False,
            },
        ],
    }
    scenarios_jsonl.write_text(json.dumps(scenario, ensure_ascii=False) + "\n", encoding="utf-8")

    responses_csv.write_text(
        "\n".join(
            [
                "scenario_id,respondent_id,where,with_friends,spend_level,reason_text,answer_seconds",
                "S000001,R0001,cafe_b,true,3,\"It's hot but cafe has WiFi.\",21",
            ]
        ),
        encoding="utf-8",
    )

    out_path = data_dir / "mandalay_decisions.jsonl"
    subprocess.run(
        [
            "python",
            str(root / "scripts" / "convert_to_mandalay_decisions.py"),
            "--input-dir",
            str(data_dir),
            "--output",
            str(out_path),
        ],
        check=True,
    )

    # Validate JSONL output parses.
    lines = out_path.read_text(encoding="utf-8").splitlines()
    assert lines, "Output is empty"
    obj = json.loads(lines[0])
    assert "state" in obj and "questions" in obj and "gold" in obj
    gold = obj["gold"]
    assert gold["where"]["label"] == "cafe_b"
    assert gold["with_friends"]["label"] == "true"
    assert gold["spend"]["label"] == "3"

    print("Smoke test passed:", out_path)


if __name__ == "__main__":
    main()

