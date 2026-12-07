from __future__ import annotations

import logging
import os
import sys

from dotenv import load_dotenv
from telegram import Update
from telegram.ext import (
    Application,
    ApplicationBuilder,
    CallbackQueryHandler,
    CommandHandler,
    ContextTypes,
    MessageHandler,
    filters,
)

from .persistence import Persistence
from .survey_flow_clean import SurveyFlowClean


logging.basicConfig(
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    level=logging.INFO,
    stream=sys.stdout,
)
# Prevent httpx from logging the bot token in request URLs.
logging.getLogger("httpx").setLevel(logging.WARNING)
logger = logging.getLogger("mandalay_survey_bot")


async def on_error(update: object, context: ContextTypes.DEFAULT_TYPE) -> None:
    err = context.error
    logger.error("Unhandled error: %s", err, exc_info=err)
    try:
        if isinstance(update, Update) and update.effective_message is not None:
            await update.effective_message.reply_text(
                "Something went wrong. Please try /start again."
            )
    except Exception:
        logger.exception("Failed to send error reply to user")


def main() -> None:
    load_dotenv()

    token = os.getenv("TELEGRAM_BOT_TOKEN")
    if not token:
        raise RuntimeError("Missing TELEGRAM_BOT_TOKEN in environment/.env")

    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    data_dir = os.path.join(project_root, "data")

    persistence = Persistence(data_dir=data_dir)
    flow = SurveyFlowClean(persistence=persistence)

    application: Application = (
        ApplicationBuilder()
        .token(token)
        .concurrent_updates(True)
        .build()
    )

    application.add_handler(CommandHandler("start", flow.start))
    application.add_handler(CommandHandler("restart", flow.start))
    application.add_handler(CommandHandler("clear", flow.clear_history))
    application.add_handler(CallbackQueryHandler(flow.handle_callback))
    application.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, flow.handle_text))
    application.add_error_handler(on_error)

    logger.info("Starting Mandalay survey bot (long polling). Data dir: %s", data_dir)
    application.run_polling(drop_pending_updates=True, allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
