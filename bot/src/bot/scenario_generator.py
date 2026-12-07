from __future__ import annotations

import random

from .models import RespondentProfile, Scenario, ScenarioOption


_OPTION_TYPE_TO_KEY = {
    "teashop": "tea_shop",
    "local_cafe": "cafe_b",
    "premium_cafe": "premium_cafe",
    "bubble_tea": "bubble_tea",
    "home": "home",
}

_NON_HOME_OPTION_TYPES = ["teashop", "local_cafe", "premium_cafe", "bubble_tea"]

# Round price menus (kyats people actually quote).
_TEASHOP_PRICES = [3000, 3500, 4000, 4500, 5000]
_COFFEE_PRICES = [5000, 6000, 7000, 8000, 9000, 10000, 12000, 15000]
_PREMIUM_COFFEE_PRICES = [8000, 9000, 10000, 12000, 13000, 15000]
_BUBBLE_TEA_PRICES = [6000, 7000, 8000, 9000, 10000, 12000, 15000]

# Distances in clean round meters.
_NEAR_DIST = [100, 150, 200, 250, 300, 400, 500]
_MID_DIST = [400, 500, 600, 700, 800, 1000, 1200]
_FAR_DIST = [800, 1000, 1200, 1500, 1800, 2000]

_SOCIAL_EVENTS = ["none", "friend_invite", "group_study", "date"]


def _round_wallet(x: float) -> int:
    # Prefer clean wallet amounts: 1,000 / 2,500 / 5,000 style, not 1098.
    rounded = int(round(x / 500.0) * 500)
    return max(3000, min(80000, rounded))


def _wallet_ks(profile: RespondentProfile, day_of_month: int) -> int:
    base_monthly = float(profile.monthly_income_ks)
    daily = base_monthly / 30.0

    if profile.payday == "end_of_month":
        multiplier = 0.4 + 0.6 * (day_of_month / 30.0)
        wallet = daily * multiplier * random.uniform(0.85, 1.15)
    elif profile.payday == "weekly":
        weekly = base_monthly / 4.0
        week_pos = (day_of_month - 1) % 7
        multiplier = 1.0 - (week_pos / 6.0) * 0.5
        wallet = weekly * multiplier * random.uniform(0.8, 1.15)
    elif profile.payday == "daily":
        wallet = daily * random.uniform(0.7, 1.25)
    else:
        wallet = random.choice(
            [3000, 5000, 7500, 10000, 15000, 20000, 25000, 30000, 40000, 50000, 60000, 80000]
        )

    return _round_wallet(wallet)


def _make_option(option_type: str) -> ScenarioOption:
    if option_type == "home":
        return ScenarioOption(
            key=_OPTION_TYPE_TO_KEY["home"],
            type="home",
            price_ks=0,
            distance_m=0,
            generator=False,
            wifi=False,
            aircon=False,
        )

    if option_type == "teashop":
        return ScenarioOption(
            key=_OPTION_TYPE_TO_KEY[option_type],
            type=option_type,
            price_ks=random.choice(_TEASHOP_PRICES),
            distance_m=random.choice(_NEAR_DIST),
            generator=False,
            wifi=False,
            aircon=False,
        )

    if option_type == "local_cafe":
        return ScenarioOption(
            key=_OPTION_TYPE_TO_KEY[option_type],
            type=option_type,
            price_ks=random.choice(_COFFEE_PRICES),
            distance_m=random.choice(_MID_DIST),
            generator=random.random() < 0.40,
            wifi=True,
            aircon=random.random() < 0.35,
        )

    if option_type == "premium_cafe":
        return ScenarioOption(
            key=_OPTION_TYPE_TO_KEY[option_type],
            type=option_type,
            price_ks=random.choice(_PREMIUM_COFFEE_PRICES),
            distance_m=random.choice(_FAR_DIST),
            generator=True,
            wifi=True,
            aircon=True,
        )

    if option_type == "bubble_tea":
        return ScenarioOption(
            key=_OPTION_TYPE_TO_KEY[option_type],
            type=option_type,
            price_ks=random.choice(_BUBBLE_TEA_PRICES),
            distance_m=random.choice(_MID_DIST),
            generator=False,
            wifi=random.random() < 0.25,
            aircon=False,
        )

    raise ValueError(f"Unknown option_type: {option_type}")


def _realistic_context() -> dict:
    """
    Build correlated Myanmar-style weather/power/time contexts.
    Rain never pairs with extreme heat like 40°C.
    """
    templates = [
        # Hot dry / peak heat
        {
            "weather": "sunny",
            "temperature_c": random.choice([36, 38, 40]),
            "time_slot": "afternoon",
            "power_cut": random.choice(["14:00-18:00", "now", "all_day"]),
        },
        {
            "weather": "sunny",
            "temperature_c": random.choice([36, 38, 40]),
            "time_slot": "lunch",
            "power_cut": random.choice(["now", "14:00-18:00", "none"]),
        },
        {
            "weather": "sunny",
            "temperature_c": random.choice([34, 36, 38]),
            "time_slot": "evening",
            "power_cut": random.choice(["none", "now", "all_day"]),
        },
        # Warm sunny mornings (cooler than afternoon)
        {
            "weather": "sunny",
            "temperature_c": random.choice([28, 30, 32]),
            "time_slot": "morning",
            "power_cut": random.choice(["none", "now"]),
        },
        # Monsoon / rainy days stay milder
        {
            "weather": "rain",
            "temperature_c": random.choice([26, 28, 30]),
            "time_slot": "morning",
            "power_cut": random.choice(["none", "now"]),
        },
        {
            "weather": "rain",
            "temperature_c": random.choice([27, 28, 30, 32]),
            "time_slot": "lunch",
            "power_cut": random.choice(["none", "14:00-18:00"]),
        },
        {
            "weather": "rain",
            "temperature_c": random.choice([26, 28, 30, 32]),
            "time_slot": "afternoon",
            "power_cut": random.choice(["none", "now", "all_day"]),
        },
        {
            "weather": "rain",
            "temperature_c": random.choice([25, 27, 28, 30]),
            "time_slot": "evening",
            "power_cut": random.choice(["none", "now"]),
        },
        # Shoulder / mixed days
        {
            "weather": "sunny",
            "temperature_c": random.choice([32, 34, 36]),
            "time_slot": "afternoon",
            "power_cut": random.choice(["none", "14:00-18:00"]),
        },
        {
            "weather": "sunny",
            "temperature_c": random.choice([30, 32, 34]),
            "time_slot": "evening",
            "power_cut": "none",
        },
        {
            "weather": "rain",
            "temperature_c": random.choice([28, 29, 30, 31]),
            "time_slot": "lunch",
            "power_cut": "none",
        },
        {
            "weather": "sunny",
            "temperature_c": random.choice([35, 37, 39]),
            "time_slot": "afternoon",
            "power_cut": "all_day",
        },
    ]
    return random.choice(templates)


class ScenarioGenerator:
    def __init__(self, get_next_scenario_id):
        self.get_next_scenario_id = get_next_scenario_id

    def generate_for_respondent(self, profile: RespondentProfile) -> list[Scenario]:
        # Draw 12 contexts with replacement but reshuffle for variety coverage.
        contexts = [_realistic_context() for _ in range(12)]
        random.shuffle(contexts)

        scenarios: list[Scenario] = []
        for ctx in contexts:
            day_of_month = random.randint(1, 30)
            wallet_ks = _wallet_ks(profile, day_of_month)
            social_event = random.choice(_SOCIAL_EVENTS)

            is_student = profile.occupation == "student"
            exam_week = is_student and (random.random() < 0.30)

            non_home_count = random.choice([2, 3])
            option_types = random.sample(_NON_HOME_OPTION_TYPES, k=non_home_count)
            other_opts = [_make_option(t) for t in option_types]
            options = other_opts + [_make_option("home")]

            scenarios.append(
                Scenario(
                    scenario_id=self.get_next_scenario_id(),
                    respondent_id=profile.respondent_id,
                    day_of_month=day_of_month,
                    wallet_ks=wallet_ks,
                    temperature_c=int(ctx["temperature_c"]),
                    weather=str(ctx["weather"]),
                    power_cut=str(ctx["power_cut"]),
                    time_slot=str(ctx["time_slot"]),
                    social_event=social_event,
                    exam_week=bool(exam_week),
                    options=options,
                )
            )

        return scenarios
