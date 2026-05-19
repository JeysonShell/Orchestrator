"""Background crew execution."""

from __future__ import annotations

import re
import threading
import time
from pathlib import Path

from dotenv import load_dotenv

from ai_team.api.project_research import research_project_for_run
from ai_team.api.store import STEP_ORDER, store
from ai_team.crew import ENV_PATH, OUTPUT_DIR
from ai_team.main import run as run_crew_cli


def _extract_banner_url(design_md: str | None, output_dir: Path) -> str | None:
    if design_md:
        match = re.search(r"https?://[^\s\)]+\.(?:png|jpg|jpeg|webp)", design_md, re.I)
        if match:
            return match.group(0)
    for pattern in ("banner.png", "banner.jpg", "design.png"):
        candidate = output_dir / pattern
        if candidate.is_file():
            return candidate.as_uri()
    return None


def _monitor_loop(run_id: str, stop_event: threading.Event) -> None:
    while not stop_event.is_set():
        run = store.get(run_id)
        if not run or run.status != "running":
            break
        store.update_progress_from_files(run)
        time.sleep(2)


def execute_run(run_id: str) -> None:
    run = store.get(run_id)
    if not run:
        return

    load_dotenv(ENV_PATH)
    stop_event = threading.Event()
    monitor = threading.Thread(
        target=_monitor_loop,
        args=(run_id, stop_event),
        daemon=True,
    )
    monitor.start()

    try:
        run = store.get(run_id)
        if not run:
            return

        research_project_for_run(run, extra_notes=run.user_notes)

        run = store.get(run_id)
        active_steps = store._steps_for_run(run) if run else []
        for step, _, _ in active_steps:
            run = store.get(run_id)
            if run:
                run.current_step = step
                run.add_log(f"Старт этапа: {step}", agent=step)

        run = store.get(run_id)
        if not run:
            return

        run_crew_cli(
            project_url=run.project_url,
            event_name=run.event_name,
            event_description=run.event_description,
            niche=run.niche,
            project_brief=run.project_brief,
            agent_steps=run.selected_agents,
        )

        run = store.get(run_id)
        if run:
            store.update_progress_from_files(run)
            store.finalize_success(run)
    except Exception as exc:
        run = store.get(run_id)
        if run:
            store.finalize_error(run, str(exc))
    finally:
        stop_event.set()
        monitor.join(timeout=3)


def start_run_async(run_id: str) -> None:
    thread = threading.Thread(target=execute_run, args=(run_id,), daemon=True)
    thread.start()


def build_results_response(run_id: str) -> dict:
    run = store.get(run_id)
    if not run:
        raise KeyError(run_id)

    design_md = run.read_text_if_exists("design_task.md")
    final_report = (
        run.read_text_if_exists("crew_result_latest.md")
        or next(
            (
                p.read_text(encoding="utf-8")
                for p in sorted(run.output_dir.glob("crew_result_*.md"), reverse=True)
            ),
            None,
        )
    )

    return {
        "seo_task_md": run.read_text_if_exists("seo_task.md"),
        "design_task_md": design_md,
        "smm_task_md": run.read_text_if_exists("smm_task.md"),
        "sales_task_md": run.read_text_if_exists("sales_task.md"),
        "final_report": final_report,
        "banner_url": _extract_banner_url(design_md, run.output_dir),
    }
