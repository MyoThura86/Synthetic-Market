$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Test-Path .\.env)) {
    Write-Error "Missing .env. Copy .env.example to .env and set TELEGRAM_BOT_TOKEN."
}

Write-Host "Starting Mandalay survey bot..."
python -m src.bot.app
