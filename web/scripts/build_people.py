"""Build the app's agent profiles from the survey training file.

One agent profile per real survey respondent (unique "Profile:" text).
No names or ids from the survey are kept; the app gives each agent a made-up name.

Usage (from the repo root):
    python web/scripts/build_people.py "mandalay_decisions (3).jsonl" web/src/demo/survey-people.json
"""

from __future__ import annotations

import json
import re
import statistics
import sys
from collections import defaultdict
from pathlib import Path

PROFILE = re.compile(
    r"Profile: (?P<age>\d+)-year-old (?P<gender>\w+) (?P<occupation>\S+) in (?P<township>.+?)\. "
    r"(?P<incomeType>\S+) (?P<monthlyIncome>\d+) Ks per month, paid (?P<payday>\S+)\. "
    r"Spends about (?P<drinkSpendWeek>\d+) Ks a week on drinks; "
    r"visits cafés (?P<cafeVisits>\d+) times and tea shops (?P<teaVisits>\d+) times a week\. "
    r"Price sensitivity (?P<priceSensitivity>\d)/5, social (?P<social>\d)/5, "
    r"likes new places (?P<novelty>\d)/5, wifi importance (?P<needsWifi>\d)/5, "
    r"aircon importance (?P<needsAircon>\d)/5\. Travels by (?P<transport>\S+)\."
)
INT_FIELDS = [
    "age", "monthlyIncome", "drinkSpendWeek", "cafeVisits", "teaVisits",
    "priceSensitivity", "social", "novelty", "needsWifi", "needsAircon",
]

# Plausible ranges. Values outside are treated as typing mistakes.
INCOME_MIN, INCOME_MAX = 30_000, 5_000_000      # Ks per month
SPEND_MAX = 200_000                              # Ks per week on drinks


def fix_income(raw: str) -> int | None:
    """Return a cleaned income, or None if it cannot be repaired."""
    value = int(raw)
    if INCOME_MIN <= value <= INCOME_MAX:
        return value
    # "200000300000" = a range typed without a separator -> average of the halves.
    if len(raw) % 2 == 0 and len(raw) >= 10:
        a, b = int(raw[: len(raw) // 2]), int(raw[len(raw) // 2:])
        if INCOME_MIN <= a <= INCOME_MAX and INCOME_MIN <= b <= INCOME_MAX:
            return int(round((a + b) / 2, -4))
    return None


def main(src: Path, out: Path) -> None:
    wallets: dict[str, list[int]] = defaultdict(list)
    order: list[str] = []
    with src.open(encoding="utf-8") as handle:
        for line in handle:
            if not line.strip():
                continue
            state = json.loads(line)["state"]
            profile, _, situation = state.partition("\nSituation:")
            if profile not in wallets:
                order.append(profile)
            match = re.search(r"Wallet: (\d+) Ks", situation)
            if match:
                wallets[profile].append(int(match.group(1)))

    people, skipped = [], 0
    for text in order:
        match = PROFILE.fullmatch(text.strip())
        if not match:
            skipped += 1
            continue
        p = match.groupdict()
        for key in INT_FIELDS:
            p[key] = int(p[key])
        p["cleaned"] = []
        p["_rawIncome"] = text  # temporary, removed below
        p["wallet"] = int(statistics.median(wallets[text])) if wallets[text] else None
        people.append(p)

    # Occupation medians for repairs.
    def median_of(field: str, occupation: str, limit_ok) -> int:
        values = [x[field] for x in people if x["occupation"] == occupation and limit_ok(x[field])]
        return int(statistics.median(values))

    for p in people:
        raw = re.search(r"(\d+) Ks per month", p.pop("_rawIncome")).group(1)
        fixed = fix_income(raw)
        if fixed is None:
            fixed = median_of("monthlyIncome", p["occupation"], lambda v: INCOME_MIN <= v <= INCOME_MAX)
        if fixed != p["monthlyIncome"]:
            p["cleaned"].append(f"monthlyIncome {p['monthlyIncome']} -> {fixed}")
            p["monthlyIncome"] = int(fixed)
        if p["drinkSpendWeek"] > SPEND_MAX:
            fixed = median_of("drinkSpendWeek", p["occupation"], lambda v: v <= SPEND_MAX)
            p["cleaned"].append(f"drinkSpendWeek {p['drinkSpendWeek']} -> {fixed}")
            p["drinkSpendWeek"] = fixed
        if p["wallet"] is None:
            p["wallet"] = median_of("wallet", p["occupation"], lambda v: v is not None)
            p["cleaned"].append("wallet missing -> occupation median")

    for index, p in enumerate(people, start=1):
        p["sid"] = f"S{index:03d}"

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(people, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    print(f"profiles: {len(people)}  skipped (unreadable): {skipped}")
    for p in people:
        for note in p["cleaned"]:
            print(f"  cleaned {p['sid']} ({p['occupation']}): {note}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]))
