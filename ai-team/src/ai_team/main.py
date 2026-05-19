"""Application entry point for the AI marketing team."""

from __future__ import annotations

import sys
from datetime import datetime
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[2]
SRC_DIR = PROJECT_ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from dotenv import load_dotenv

from ai_team.crew import AITeamCrew, ENV_PATH, OUTPUT_DIR


def _load_environment() -> None:
    """Load environment variables from the project .env file."""
    if not ENV_PATH.exists():
        print(f"Предупреждение: файл .env не найден по пути {ENV_PATH}")
    load_dotenv(ENV_PATH)


def _save_result_to_file(result: Any) -> Path:
    """Save crew output to output/result_{timestamp}.txt."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_path = OUTPUT_DIR / f"result_{timestamp}.txt"
    raw_output = getattr(result, "raw", str(result))
    output_path.write_text(raw_output, encoding="utf-8")
    return output_path


def run(
    project_url: str,
    event_name: str,
    event_description: str,
    niche: str,
    project_brief: str = "",
    agent_steps: list[str] | None = None,
) -> Any:
    """
    Run the AI team crew for the given project.

    Args:
        project_url: Public URL of the project page.
        event_name: Title derived from the page (or manual).
        event_description: Summary for agents.
        niche: Niche or category for SEO and sales targeting.
        project_brief: Full text from page analysis.
        agent_steps: Agents to run (seo, design, smm, sales). Default: all.

    Returns:
        Crew kickoff result object.
    """
    _load_environment()

    if not project_url.strip():
        raise ValueError("Параметр project_url не может быть пустым.")
    if not event_name.strip():
        raise ValueError("Параметр event_name не может быть пустым.")
    if not event_description.strip():
        raise ValueError("Параметр event_description не может быть пустым.")
    if not niche.strip():
        raise ValueError("Параметр niche не может быть пустым.")

    inputs = {
        "project_url": project_url.strip(),
        "event_name": event_name.strip(),
        "event_description": event_description.strip(),
        "niche": niche.strip(),
        "project_brief": (project_brief or event_description).strip(),
    }

    print("Запуск AI-команды...")
    print(f"  Проект: {inputs['event_name']}")
    print(f"  URL: {inputs['project_url']}")
    print(f"  Ниша: {inputs['niche']}")
    if agent_steps:
        print(f"  Агенты: {', '.join(agent_steps)}")

    try:
        result = AITeamCrew().run(inputs=inputs, agent_steps=agent_steps)
    except EnvironmentError as exc:
        print(f"Ошибка конфигурации: {exc}")
        print("Проверьте файл .env (OPENAI_API_KEY, SERPER_API_KEY и др.).")
        raise
    except Exception as exc:
        print(f"Ошибка при выполнении crew: {exc}")
        raise

    try:
        output_path = _save_result_to_file(result)
    except OSError as exc:
        print(f"Не удалось сохранить результат в файл: {exc}")
        raise

    print("\n--- Результат ---\n")
    print(getattr(result, "raw", str(result)))
    print(f"\n✅ Задача выполнена. Результат сохранён в output/")
    print(f"   Файл: {output_path}")

    return result


if __name__ == "__main__":
    try:
        from ai_team.project_analyzer import analyze_project_url

        sample = analyze_project_url(
            "https://example.com",
            extra_notes="Тестовый запуск",
        )
        run(
            project_url=sample["project_url"],
            event_name=sample["event_name"],
            event_description=sample["event_description"],
            niche="концерты Москва",
            project_brief=sample["project_brief"],
        )
    except KeyboardInterrupt:
        print("\nВыполнение прервано пользователем.")
        sys.exit(130)
    except (ValueError, EnvironmentError) as exc:
        print(f"\nЗапуск невозможен: {exc}")
        sys.exit(1)
    except Exception as exc:
        print(f"\nКритическая ошибка: {exc}")
        sys.exit(1)
