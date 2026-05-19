"""Runtime settings (not persisted to browser storage)."""

from __future__ import annotations

import os

from dotenv import load_dotenv

from ai_team.crew import ENV_PATH

_telegram_enabled = False


def load_env() -> None:
    load_dotenv(ENV_PATH)


def env_configured(key: str) -> bool:
    return bool(os.getenv(key, "").strip())


def get_settings_status() -> dict[str, bool]:
    load_env()
    return {
        "openai": env_configured("OPENAI_API_KEY"),
        "serper": env_configured("SERPER_API_KEY"),
        "telegram_bot": env_configured("TELEGRAM_BOT_TOKEN"),
        "telegram_chat": env_configured("TELEGRAM_CHAT_ID"),
        "telegram_enabled": _telegram_enabled,
    }


def set_telegram_enabled(enabled: bool) -> dict[str, bool]:
    global _telegram_enabled
    _telegram_enabled = enabled
    return get_settings_status()
