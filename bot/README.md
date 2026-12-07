# Mandalay Survey Telegram Bot

This Telegram bot collects:
- a respondent profile (saved to `data/respondents.csv`)
- per-person randomized scenarios (saved to `data/scenarios.jsonl`)
- per-scenario answers (saved to `data/responses.csv`)

Then you can convert the collected files into Unsloth training format (`data/mandalay_decisions.jsonl`) using:
- `python scripts/convert_to_mandalay_decisions.py`

## Prerequisites

- Python 3.10+

## Setup

```bash
cd bot
pip install -r requirements.txt
copy .env.example .env
```

Set `TELEGRAM_BOT_TOKEN` in `.env`.

## Run the bot (long polling)

```bash
python -m src.bot.app
```

Or on Windows:

```powershell
.\run_bot.ps1
```

Production notes:
- Keep `.env` private (it is gitignored).
- The bot writes live survey files under `data/`.
- Use `/start` or `/restart` to begin a new survey.

## Generate `mandalay_decisions.jsonl`

After collecting some data:

```bash
python scripts/convert_to_mandalay_decisions.py --input-dir data --output data/mandalay_decisions.jsonl
```

## Quick smoke test (no Telegram)

If you want to sanity-check the converter structure before collecting real data:

1. Create a small dummy dataset under `data/` (3 files):
   - `data/respondents.csv`
   - `data/scenarios.jsonl`
   - `data/responses.csv`
2. Run the converter command above.
3. Confirm the output file is valid JSONL (each line is a JSON object with keys: `state`, `questions`, `gold`).

Expected `gold` structure:
- `gold.where.label` should match `responses.csv.where`
- `gold.with_friends.label` should be `"true"` or `"false"`
- `gold.spend.label` should be `"0".."3"`

## Feeding Unsloth

When you run Unsloth’s “train decision models on your own data”, watch the dataset build log for:
- `Skipped 0 of N decisions`

If you see skipped decisions, it usually means the dataset rows don’t match the expected schema (most commonly: choice labels / criteria keys mismatch, or `questions` is not a JSON string).

## Notes

- This is a file-polling/local long-running bot. Make sure the `data/` folder is writable.

