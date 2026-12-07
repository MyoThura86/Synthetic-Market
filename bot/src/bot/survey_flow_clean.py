from __future__ import annotations

import time
from datetime import datetime, timezone
from typing import Any

from telegram import InlineKeyboardButton, InlineKeyboardMarkup, KeyboardButton, ReplyKeyboardMarkup, Update
from telegram.ext import ContextTypes

from .models import RespondentProfile, ScenarioResponse
from .persistence import Persistence
from .scenario_generator import ScenarioGenerator


GENDER_CHOICES = ["F", "M", "other", "no_answer"]
OCCUPATION_CHOICES = [
    "student",
    "office_worker",
    "daily_wage",
    "shop_owner",
    "freelancer",
    "other",
]
INCOME_TYPE_CHOICES = ["monthly_salary", "daily_wage", "parent_allowance", "business_income"]
PAYDAY_CHOICES = ["end_of_month", "daily", "weekly", "irregular"]
TRANSPORT_CHOICES = ["walk", "bicycle", "motorbike", "car", "bus", "other"]
SCALE_FIELDS = ["price_sensitivity", "social", "novelty", "needs_wifi", "needs_aircon"]

SCALE_CHOICES = ["1", "2", "3", "4", "5"]

CLEAR_HISTORY_LABEL = "🗑 Clear history"
CLEAR_HISTORY_ALIASES = {
    CLEAR_HISTORY_LABEL.lower(),
    "clear history",
    "clear",
    "ရှင်းမည်",
    "history ရှင်းမည်",
}


def _is_int(s: str) -> bool:
    try:
        int(s)
        return True
    except Exception:
        return False


def _utc_iso_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def _utc_now_ts() -> float:
    return datetime.now(timezone.utc).timestamp()


def _format_option_label(opt: dict[str, Any]) -> str:
    t = opt.get("type")
    price = opt.get("price_ks", 0)
    dist = opt.get("distance_m", 0)
    if t == "home":
        return "အိမ် (0 Ks)"

    type_label = {
        "teashop": "တီးဆိုင်",
        "local_cafe": "ကော်ဖီဆိုင်",
        "premium_cafe": "ပရီမီယံကော်ဖီဆိုင်",
        "bubble_tea": "ဘဘယ်လ်တီ",
    }.get(t, t)

    feature_bits: list[str] = []
    if opt.get("wifi"):
        feature_bits.append("WiFi")
    if opt.get("generator"):
        feature_bits.append("ဂျင်နရေတာ")
    if opt.get("aircon"):
        feature_bits.append("Aircon")

    features = f" ({','.join(feature_bits)})" if feature_bits else ""
    return f"{type_label}: {price} Ks, {dist}m{features}"


class SurveyFlowClean:
    def __init__(self, persistence: Persistence):
        self.persistence = persistence
        self.scenario_generator = ScenarioGenerator(get_next_scenario_id=self.persistence.next_scenario_id)

    def _main_reply_keyboard(self) -> ReplyKeyboardMarkup:
        return ReplyKeyboardMarkup(
            [[KeyboardButton(CLEAR_HISTORY_LABEL)]],
            resize_keyboard=True,
            is_persistent=True,
        )

    # ---------- /start ----------
    async def start(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        telegram_user_id = str(update.effective_user.id)
        # Always start a fresh survey session from /start or /restart.
        session = self.persistence.new_session(telegram_user_id)
        self.persistence.save_session(telegram_user_id, session)
        if update.message is not None:
            await update.message.reply_text(
                "Survey bot ready.\n"
                "အောက်က 'Clear history' ခလုတ်နဲ့ session ကို ရှင်းနိုင်ပါတယ်။",
                reply_markup=self._main_reply_keyboard(),
            )
        await self._send_consent(update, context, session)

    async def clear_history(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        await self._clear_user_history(update, context, via_callback=False)

    async def _clear_user_history(
        self,
        update: Update,
        context: ContextTypes.DEFAULT_TYPE,
        *,
        via_callback: bool,
    ) -> None:
        telegram_user_id = str(update.effective_user.id)
        self.persistence.clear_session(telegram_user_id)
        # Keep a blank session so next taps don't crash.
        session = self.persistence.new_session(telegram_user_id)
        session["status"] = "cleared"
        self.persistence.save_session(telegram_user_id, session)

        text = (
            "History cleared.\n"
            "သင့် survey session ကို ရှင်းလိုက်ပါပြီ။\n"
            "ပြန်စချင်ရင် /start ကိုနှိပ်ပါ။"
        )
        keyboard = InlineKeyboardMarkup(
            [[InlineKeyboardButton("ပြန်စမည် (/start)", callback_data="restart_survey")]]
        )

        if via_callback and update.callback_query is not None:
            await update.callback_query.edit_message_text(text, reply_markup=keyboard)
            if update.effective_message is not None:
                await update.effective_message.reply_text(
                    "Clear history button is ready.",
                    reply_markup=self._main_reply_keyboard(),
                )
            return

        if update.message is not None:
            await update.message.reply_text(
                text,
                reply_markup=self._main_reply_keyboard(),
            )
            await update.message.reply_text("ပြန်စရန်:", reply_markup=keyboard)

    async def _send_consent(
        self, update: Update, context: ContextTypes.DEFAULT_TYPE, session: dict[str, Any]
    ) -> None:
        session["status"] = "collecting_consent"
        session["discarded"] = False
        self.persistence.save_session(str(update.effective_user.id), session)

        keyboard = InlineKeyboardMarkup(
            [
                [InlineKeyboardButton("ဟုတ်ကဲ့ (သဘောတူပါသည်)", callback_data="consent_true")],
                [InlineKeyboardButton("မဟုတ်ပါ (မသုံးပါနဲ့)", callback_data="consent_false")],
                [InlineKeyboardButton("🗑 Clear history", callback_data="clear_history")],
            ]
        )
        if update.message is None:
            return
        await update.message.reply_text(
            "သင့်အဖြေများကို သုတေသန/သင်တန်းအတွက် အသုံးပြုခွင့်ပေးပါသလား?\n"
            "သဘောတူပါက 'ဟုတ်ကဲ့' ကိုနှိပ်ပါ။",
            reply_markup=keyboard,
        )

    # ---------- callbacks ----------
    async def handle_callback(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        query = update.callback_query
        if query is None or query.data is None:
            return
        await query.answer()

        telegram_user_id = str(update.effective_user.id)
        session = self.persistence.load_session(telegram_user_id)
        if session is None:
            session = self.persistence.new_session(telegram_user_id)
            self.persistence.save_session(telegram_user_id, session)

        data = query.data
        status = session.get("status")

        # Always available: clear history / restart
        if data == "clear_history":
            await self._clear_user_history(update, context, via_callback=True)
            return
        if data == "restart_survey":
            # Recreate a fresh session and continue from consent.
            session = self.persistence.new_session(telegram_user_id)
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text("အသစ်ပြန်စနေပါတယ်...")
            if update.effective_message is not None:
                session["status"] = "collecting_consent"
                self.persistence.save_session(telegram_user_id, session)
                keyboard = InlineKeyboardMarkup(
                    [
                        [InlineKeyboardButton("ဟုတ်ကဲ့ (သဘောတူပါသည်)", callback_data="consent_true")],
                        [InlineKeyboardButton("မဟုတ်ပါ (မသုံးပါနဲ့)", callback_data="consent_false")],
                        [InlineKeyboardButton("🗑 Clear history", callback_data="clear_history")],
                    ]
                )
                await update.effective_message.reply_text(
                    "သင့်အဖြေများကို သုတေသန/သင်တန်းအတွက် အသုံးပြုခွင့်ပေးပါသလား?\n"
                    "သဘောတူပါက 'ဟုတ်ကဲ့' ကိုနှိပ်ပါ။",
                    reply_markup=keyboard,
                )
            return

        # Consent gate
        if status == "collecting_consent":
            if data == "consent_true":
                session["discarded"] = False
                session["respondent_id"] = self.persistence.next_respondent_id()
                session["profile"] = {}
                session["status"] = "profile_age"
                self.persistence.save_session(telegram_user_id, session)
                await query.edit_message_text("အသက်ဘယ်နှစ်နှစ်လဲ? (နံပါတ်ဖြင့်ရေးပါ)")
                return
            if data == "consent_false":
                session["discarded"] = True
                session["status"] = "completed_discarded"
                self.persistence.save_session(telegram_user_id, session)
                await query.edit_message_text("ကျေးဇူးပါ။ အချက်အလက်မသိမ်းပါဘူး။")
                return

        # Profile selection stages
        if status == "profile_gender":
            session["profile"]["gender"] = data
            session["status"] = "profile_occupation"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text(
                "အလုပ်/အကိုင် ဘာလဲ? (ရွေးပါ)",
                reply_markup=self._choices_keyboard(OCCUPATION_CHOICES),
            )
            return

        if status == "profile_occupation":
            session["profile"]["occupation"] = data
            session["status"] = "profile_township"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text("နေထိုင်တဲ့ Township ကိုရေးပါ (ဥပမာ: Chan Aye Thar San)")
            return

        if status == "profile_income_type":
            session["profile"]["income_type"] = data
            session["status"] = "profile_monthly_income_ks"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text("လစဉ် ဝင်ငွေ (Ks) ဘယ်လောက်လဲ? နံပါတ်ဖြင့်ရေးပါ (range လည်းရ)")
            return

        if status == "profile_payday":
            session["profile"]["payday"] = data
            session["status"] = "profile_drink_spend_week_ks"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text("တစ်ပတ်အတွင်း သောက်စရာ/ကော်ဖီ/လက်ဖက်ရည် စား/သုံးငွေ (Ks) ?")
            return

        if status.startswith("profile_scale_"):
            field = status.removeprefix("profile_scale_")
            if field not in SCALE_FIELDS:
                return
            if data not in SCALE_CHOICES:
                return
            session["profile"][field] = int(data)
            next_field = self._next_scale_field(field)
            if next_field is None:
                session["status"] = "profile_transport"
                self.persistence.save_session(telegram_user_id, session)
                await query.edit_message_text(
                    "ခရီးသွားပုံစံ ဘာလဲ? (ရွေးပါ)",
                    reply_markup=self._choices_keyboard(TRANSPORT_CHOICES),
                )
            else:
                session["status"] = f"profile_scale_{next_field}"
                self.persistence.save_session(telegram_user_id, session)
                await query.edit_message_text(
                    self._scale_prompt_text(next_field),
                    reply_markup=self._choices_keyboard(SCALE_CHOICES),
                )
            return

        if status == "profile_transport":
            session["profile"]["transport"] = data
            # finalize respondent + generate scenarios + ask scenario #1
            profile = self._build_respondent_profile(session, created_at=_utc_iso_now())
            self.persistence.append_respondent(profile)

            scenarios = self.scenario_generator.generate_for_respondent(profile)
            for sc in scenarios:
                self.persistence.append_scenario(sc)

            session["scenarios"] = [sc.to_jsonl_dict() for sc in scenarios]
            session["scenario_index"] = 0
            session["status"] = "scenario_where"
            session["current_response"] = {}
            session["scenario_started_at_ts"] = _utc_now_ts()
            self.persistence.save_session(telegram_user_id, session)

            await query.edit_message_text(self._scenario_where_prompt_text(session), reply_markup=self._scenario_where_keyboard(session))
            return

        # Scenario stages
        if status == "scenario_where":
            session["current_response"]["where"] = data

            # Staying home: skip friends + spend questions.
            if data == "home":
                session["current_response"]["with_friends"] = False
                session["current_response"]["spend_level"] = 0
                session["status"] = "scenario_reason"
                self.persistence.save_session(telegram_user_id, session)
                await query.edit_message_text(
                    "အိမ်မှာနေမယ်ရွေးထားပါတယ်။\n"
                    "ဘာကြောင့်လဲ? (optional)\n"
                    "တစ်ကြောင်းလောက်ရေးပါ။ မရေးချင်ရင် 'မရေးချင်ပါ' ကိုနှိပ်ပါ။",
                    reply_markup=InlineKeyboardMarkup(
                        [[InlineKeyboardButton("မရေးချင်ပါ", callback_data="skip_reason")]]
                    ),
                )
                return

            session["status"] = "scenario_with_friends"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text(
                "သူငယ်ချင်းတွေနဲ့ သွားမလား? (Yes/No)",
                reply_markup=self._yes_no_keyboard(),
            )
            return

        if status == "scenario_with_friends":
            session["current_response"]["with_friends"] = data == "true"
            session["status"] = "scenario_spend"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text("ဒီထွက်ခွာမှုအတွက် ဘယ်လောက်သုံးမလဲ? (ရွေးပါ)", reply_markup=self._spend_keyboard())
            return

        if status == "scenario_spend":
            if data not in {"0", "1", "2", "3"}:
                return
            session["current_response"]["spend_level"] = int(data)
            session["status"] = "scenario_reason"
            self.persistence.save_session(telegram_user_id, session)
            await query.edit_message_text(
                "ဘာကြောင့်လဲ? (optional)\nတစ်ကြောင်းလောက်ရေးပါ။\nမရေးချင်ရင် 'မရေးချင်ပါ' ကိုနှိပ်ပါ။",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("မရေးချင်ပါ", callback_data="skip_reason")]]),
            )
            return

        if status == "scenario_reason":
            if data != "skip_reason":
                return
            # finalize with empty reason
            result = await self._finalize_current_scenario(telegram_user_id, session, reason_text="")
            self.persistence.save_session(telegram_user_id, session)
            if result["done"]:
                await query.edit_message_text("ပြီးပါပြီ။ ကျေးဇူးတင်ပါတယ်!")
            else:
                session["status"] = "scenario_where"
                self.persistence.save_session(telegram_user_id, session)
                await query.edit_message_text(result["next_prompt"], reply_markup=result["next_keyboard"])
            return

        await query.edit_message_text("ဒီခလုတ်က ဒီအဆင့်မှာ မကိုက်ညီပါဘူး။ /start ကိုပြန်နှိပ်ပါ။")

    # ---------- text messages ----------
    async def handle_text(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        if update.message is None or update.message.text is None:
            return

        telegram_user_id = str(update.effective_user.id)
        session = self.persistence.load_session(telegram_user_id)
        if session is None:
            await self.start(update, context)
            return

        text = update.message.text.strip()
        if text.lower() in CLEAR_HISTORY_ALIASES:
            await self._clear_user_history(update, context, via_callback=False)
            return

        status = session.get("status")

        if status == "profile_age":
            if not _is_int(text):
                await update.message.reply_text("နံပါတ်ဖြင့်ရေးပါ (ဥပမာ: 21)")
                return
            age = int(text)
            if age < 10 or age > 100:
                await update.message.reply_text("အသက်အကွာအဝေး မမှန်ပါ။ ပြန်ရေးပါ။")
                return
            session["profile"]["age"] = age
            session["status"] = "profile_gender"
            self.persistence.save_session(telegram_user_id, session)
            await update.message.reply_text("လိင်/ကျား ဘာလဲ? (ရွေးပါ)", reply_markup=self._choices_keyboard(GENDER_CHOICES))
            return

        if status == "profile_township":
            session["profile"]["township"] = text
            session["status"] = "profile_income_type"
            self.persistence.save_session(telegram_user_id, session)
            await update.message.reply_text("ဝင်ငွေ အမျိုးအစား ဘာလဲ? (ရွေးပါ)", reply_markup=self._choices_keyboard(INCOME_TYPE_CHOICES))
            return

        if status == "profile_monthly_income_ks":
            cleaned = "".join(ch for ch in text if ch.isdigit())
            if not cleaned:
                await update.message.reply_text("Ks အတွက် နံပါတ်တင်ပါ (ဥပမာ: 150000)")
                return
            session["profile"]["monthly_income_ks"] = int(cleaned)
            session["status"] = "profile_payday"
            self.persistence.save_session(telegram_user_id, session)
            await update.message.reply_text("လစာ/ဝင်ငွေ ရချိန် ဘယ်လိုလဲ? (ရွေးပါ)", reply_markup=self._choices_keyboard(PAYDAY_CHOICES))
            return

        if status == "profile_drink_spend_week_ks":
            if not _is_int(text):
                await update.message.reply_text("နံပါတ်ဖြင့်ရေးပါ (Ks)")
                return
            session["profile"]["drink_spend_week_ks"] = int(text)
            session["status"] = "profile_cafe_visits_week"
            self.persistence.save_session(telegram_user_id, session)
            await update.message.reply_text("တစ်ပတ်မှာ ကော်ဖီဆိုင်ကို ဘယ်နှစ်ခေါက် သွားလဲ? (နံပါတ်)")
            return

        if status == "profile_cafe_visits_week":
            if not _is_int(text):
                await update.message.reply_text("နံပါတ်ဖြင့်ရေးပါ")
                return
            session["profile"]["cafe_visits_week"] = int(text)
            session["status"] = "profile_teashop_visits_week"
            self.persistence.save_session(telegram_user_id, session)
            await update.message.reply_text("တစ်ပတ်မှာ တီးဆိုင်ကို ဘယ်နှစ်ခေါက် သွားလဲ? (နံပါတ်)")
            return

        if status == "profile_teashop_visits_week":
            if not _is_int(text):
                await update.message.reply_text("နံပါတ်ဖြင့်ရေးပါ")
                return
            session["profile"]["teashop_visits_week"] = int(text)
            session["status"] = "profile_scale_price_sensitivity"
            self.persistence.save_session(telegram_user_id, session)
            await update.message.reply_text(
                self._scale_prompt_text("price_sensitivity"),
                reply_markup=self._choices_keyboard(SCALE_CHOICES),
            )
            return

        if status == "scenario_reason":
            # finalize with provided reason text
            result = await self._finalize_current_scenario(telegram_user_id, session, reason_text=text)
            self.persistence.save_session(telegram_user_id, session)
            if result["done"]:
                await update.message.reply_text("ပြီးပါပြီ။ ကျေးဇူးတင်ပါတယ်!")
            else:
                await update.message.reply_text(result["next_prompt"], reply_markup=result["next_keyboard"])
            return

        # Fallback
        await update.message.reply_text("ဒီအဆင့်မှာ ခလုတ်/နံပါတ်နဲ့ ဖြေပါ။ /start ကိုပြန်နှိပ်ပါ။")

    # ---------- helpers ----------
    def _choices_keyboard(self, values: list[str]) -> InlineKeyboardMarkup:
        return InlineKeyboardMarkup([[InlineKeyboardButton(v, callback_data=v)] for v in values])

    def _yes_no_keyboard(self) -> InlineKeyboardMarkup:
        return InlineKeyboardMarkup(
            [
                [InlineKeyboardButton("ဟုတ်", callback_data="true")],
                [InlineKeyboardButton("မဟုတ်", callback_data="false")],
            ]
        )

    def _spend_keyboard(self) -> InlineKeyboardMarkup:
        return InlineKeyboardMarkup(
            [
                [InlineKeyboardButton("0 Ks", callback_data="0")],
                [InlineKeyboardButton("5,000 Ks အောက်", callback_data="1")],
                [InlineKeyboardButton("5,000–10,000 Ks", callback_data="2")],
                [InlineKeyboardButton("10,000 Ks အထက်", callback_data="3")],
            ]
        )

    def _scale_prompt_text(self, field: str) -> str:
        mapping = {
            "price_sensitivity": "စျေးနှုန်းအပေါ် စိတ်ကျမှု (1–5)",
            "social": "သူငယ်ချင်း/လူမှုရေးလိုအပ်မှု (1–5)",
            "novelty": "အသစ်အဆန်းကိုကြိုက်မှု (1–5)",
            "needs_wifi": "WiFi လိုအပ်မှု (1–5)",
            "needs_aircon": "Aircon လိုအပ်မှု (1–5)",
        }
        return mapping.get(field, f"{field} (1–5)")

    def _next_scale_field(self, field: str) -> str | None:
        idx = SCALE_FIELDS.index(field)
        if idx + 1 >= len(SCALE_FIELDS):
            return None
        return SCALE_FIELDS[idx + 1]

    def _scenario_where_prompt_text(self, session: dict[str, Any]) -> str:
        idx = int(session["scenario_index"])
        sc = session["scenarios"][idx]
        exam = "exam week" if sc.get("exam_week") else "not exam week"
        return (
            f"အခြေအနေ #{idx + 1}/12\n"
            f"Day {sc['day_of_month']}, {sc['time_slot']}. Wallet: {sc['wallet_ks']} Ks.\n"
            f"{sc['weather']}, {sc['temperature_c']}°C. Power cut: {sc['power_cut']}.\n"
            f"Social: {sc['social_event']}. {exam}.\n"
            "ဒီနေ့ ဒီအချိန်မှာ ဘယ်နေရာကို သွားမလဲ? (ရွေးပါ)"
        )

    def _scenario_where_keyboard(self, session: dict[str, Any]) -> InlineKeyboardMarkup:
        idx = int(session["scenario_index"])
        sc = session["scenarios"][idx]
        buttons: list[list[InlineKeyboardButton]] = []
        for opt in sc["options"]:
            buttons.append([InlineKeyboardButton(_format_option_label(opt), callback_data=opt["key"])])
        return InlineKeyboardMarkup(buttons)

    def _build_respondent_profile(self, session: dict[str, Any], created_at: str) -> RespondentProfile:
        p = session["profile"]
        return RespondentProfile(
            respondent_id=session["respondent_id"],
            age=int(p["age"]),
            gender=str(p["gender"]),
            occupation=str(p["occupation"]),
            township=str(p["township"]),
            income_type=str(p["income_type"]),
            monthly_income_ks=int(p["monthly_income_ks"]),
            payday=str(p["payday"]),
            drink_spend_week_ks=int(p["drink_spend_week_ks"]),
            cafe_visits_week=int(p["cafe_visits_week"]),
            teashop_visits_week=int(p["teashop_visits_week"]),
            price_sensitivity=int(p["price_sensitivity"]),
            social=int(p["social"]),
            novelty=int(p["novelty"]),
            needs_wifi=int(p["needs_wifi"]),
            needs_aircon=int(p["needs_aircon"]),
            transport=str(p["transport"]),
            consent=True,
            created_at=created_at,
        )

    async def _finalize_current_scenario(
        self, telegram_user_id: str, session: dict[str, Any], reason_text: str
    ) -> dict[str, Any]:
        idx = int(session["scenario_index"])
        sc = session["scenarios"][idx]

        started_ts = float(session.get("scenario_started_at_ts", _utc_now_ts()))
        elapsed = int(max(1, _utc_now_ts() - started_ts))

        cr = session.setdefault("current_response", {})
        response = ScenarioResponse(
            scenario_id=sc["scenario_id"],
            respondent_id=sc["respondent_id"],
            where=str(cr["where"]),
            with_friends=bool(cr["with_friends"]),
            spend_level=int(cr["spend_level"]),
            reason_text=reason_text,
            answer_seconds=elapsed,
        )
        self.persistence.append_response(response)

        # Move forward
        if idx >= 11:
            session["status"] = "completed"
            session["completed_at"] = _utc_iso_now()
            session.pop("current_response", None)
            return {"done": True}

        session["scenario_index"] = idx + 1
        session["current_response"] = {}
        session["scenario_started_at_ts"] = _utc_now_ts()
        session["status"] = "scenario_where"

        next_prompt = self._scenario_where_prompt_text(session)
        next_keyboard = self._scenario_where_keyboard(session)
        return {"done": False, "next_prompt": next_prompt, "next_keyboard": next_keyboard}

