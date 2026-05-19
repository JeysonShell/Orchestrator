#!/usr/bin/env python3
"""Test script for running the AI team crew with sample data."""

from __future__ import annotations

import os
import sys
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent
SRC_DIR = PROJECT_ROOT / "src"
ENV_PATH = PROJECT_ROOT / ".env"
OUTPUT_PATH = PROJECT_ROOT / "output" / "test_result.txt"

REQUIRED_ENV_KEYS = ("OPENAI_API_KEY", "SERPER_API_KEY")

TEST_PROJECT_URL = "https://example.com"
TEST_NICHE = "мероприятия тест"


def _setup_import_path() -> None:
    """Allow importing ai_team package from src/."""
    if str(SRC_DIR) not in sys.path:
        sys.path.insert(0, str(SRC_DIR))


def _load_environment() -> None:
    """Load environment variables from .env."""
    if not ENV_PATH.exists():
        print(f"❌ Файл .env не найден: {ENV_PATH}")
        sys.exit(1)
    load_dotenv(ENV_PATH)
    print(f"✓ Загружен .env из {ENV_PATH}")


def _validate_env_keys() -> None:
    """Ensure required API keys are set."""
    missing = [
        key for key in REQUIRED_ENV_KEYS if not os.getenv(key, "").strip()
    ]
    if missing:
        print("❌ Не заданы обязательные переменные окружения:")
        for key in missing:
            print(f"   - {key}")
        print("\nЗаполните их в файле .env и запустите скрипт снова.")
        sys.exit(1)

    print("✓ Все обязательные ключи заданы:")
    for key in REQUIRED_ENV_KEYS:
        print(f"   - {key}")


def _print_formatted_result(result: object, inputs: dict) -> None:
    """Print crew result with readable formatting."""
    raw_output = getattr(result, "raw", str(result))
    separator = "=" * 60

    print(f"\n{separator}")
    print(" AI TEAM — РЕЗУЛЬТАТ ТЕСТОВОГО ЗАПУСКА")
    print(separator)
    print(f"\nПроект: {inputs.get('event_name', '—')}")
    print(f"URL:    {inputs.get('project_url', '—')}")
    print(f"Ниша:   {inputs.get('niche', '—')}")
    print(f"\n{separator}\n")
    print(raw_output)
    print(f"\n{separator}\n")


def _save_result(result: object) -> Path:
    """Save test output to output/test_result.txt."""
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    raw_output = getattr(result, "raw", str(result))
    OUTPUT_PATH.write_text(raw_output, encoding="utf-8")
    return OUTPUT_PATH


def main() -> None:
    """Run a test crew execution."""
    print("Запуск тестового прогона AI Team...\n")

    _setup_import_path()
    _load_environment()
    _validate_env_keys()

    from ai_team.crew import AITeamCrew
    from ai_team.project_analyzer import analyze_project_url

    print("\nИзучаем страницу проекта...")
    try:
        analyzed = analyze_project_url(TEST_PROJECT_URL, extra_notes="тестовый запуск")
    except ValueError as exc:
        print(f"❌ {exc}")
        sys.exit(1)

    inputs = {
        **analyzed,
        "niche": TEST_NICHE,
    }

    print("\nПараметры теста:")
    for key in ("project_url", "event_name", "niche"):
        print(f"  {key}: {inputs[key]}")

    print("\nЗапуск crew (это может занять несколько минут)...\n")

    try:
        result = AITeamCrew().run(inputs=inputs)
    except KeyboardInterrupt:
        print("\nВыполнение прервано пользователем.")
        sys.exit(130)
    except EnvironmentError as exc:
        print(f"\n❌ Ошибка конфигурации: {exc}")
        sys.exit(1)
    except Exception as exc:
        print(f"\n❌ Ошибка при выполнении crew: {exc}")
        sys.exit(1)

    _print_formatted_result(result, inputs)

    try:
        output_path = _save_result(result)
    except OSError as exc:
        print(f"❌ Не удалось сохранить результат: {exc}")
        sys.exit(1)

    print(f"✅ Тест завершён. Результат сохранён в {output_path}")


if __name__ == "__main__":
    main()
