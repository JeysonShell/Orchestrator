"""In-memory run store and persistence helpers."""

from __future__ import annotations

import json
import shutil
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from ai_team.agent_steps import CANONICAL_AGENT_STEPS, normalize_agent_steps
from ai_team.crew import OUTPUT_DIR, PROJECT_ROOT

RUNS_INDEX_PATH = PROJECT_ROOT / "output" / "runs_index.json"
RUNS_ROOT = PROJECT_ROOT / "output" / "runs"

AGENT_META: dict[str, tuple[str, str]] = {
    "seo": ("seo", "SEO Специалист"),
    "design": ("designer", "AI Дизайнер"),
    "smm": ("smm", "SMM Специалист"),
    "sales": ("sales", "Агент продаж"),
}

STEP_ORDER: list[tuple[str, str, int]] = [
    ("seo", "seo_task.md", 25),
    ("design", "design_task.md", 50),
    ("smm", "smm_task.md", 75),
    ("sales", "sales_task.md", 90),
]


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _iso(dt: datetime) -> str:
    return dt.isoformat()


@dataclass
class RunRecord:
    id: str
    project_url: str
    event_name: str
    event_description: str
    niche: str
    user_notes: str = ""
    project_brief: str = ""
    selected_agents: list[str] = field(
        default_factory=lambda: list(CANONICAL_AGENT_STEPS)
    )
    status: str = "idle"
    current_step: str | None = None
    progress: int = 0
    started_at: datetime = field(default_factory=_utc_now)
    finished_at: datetime | None = None
    error_message: str | None = None
    failed_step: str | None = None
    logs: list[dict[str, Any]] = field(default_factory=list)
    output_dir: Path = field(default_factory=Path)

    def add_log(
        self,
        message: str,
        *,
        agent: str = "system",
        level: str = "info",
    ) -> None:
        self.logs.append(
            {
                "timestamp": _iso(_utc_now()),
                "agent": agent,
                "level": level,
                "message": message,
            }
        )

    def output_path(self, filename: str) -> Path:
        return self.output_dir / filename

    def read_text_if_exists(self, filename: str) -> str | None:
        path = self.output_path(filename)
        if path.is_file():
            return path.read_text(encoding="utf-8")
        return None


class RunStore:
    def __init__(self) -> None:
        self._runs: dict[str, RunRecord] = {}
        self._lock = Lock()
        self._active_run_id: str | None = None
        self._load_index()

    def _load_index(self) -> None:
        if not RUNS_INDEX_PATH.is_file():
            return
        try:
            data = json.loads(RUNS_INDEX_PATH.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            return
        for item in data.get("runs", []):
            run_id = item.get("id")
            if not run_id:
                continue
            output_dir = RUNS_ROOT / run_id
            if not output_dir.is_dir():
                continue
            started = datetime.fromisoformat(item["started_at"])
            finished_raw = item.get("finished_at")
            finished = (
                datetime.fromisoformat(finished_raw) if finished_raw else None
            )
            record = RunRecord(
                id=run_id,
                project_url=item.get("project_url", ""),
                event_name=item["event_name"],
                event_description=item.get("event_description", ""),
                niche=item["niche"],
                user_notes=item.get("user_notes", ""),
                project_brief=item.get("project_brief", ""),
                selected_agents=normalize_agent_steps(
                    item.get("selected_agents"),
                ),
                status=item.get("status", "success"),
                current_step=item.get("current_step"),
                progress=int(item.get("progress", 100)),
                started_at=started,
                finished_at=finished,
                output_dir=output_dir,
            )
            self._runs[run_id] = record

    def _save_index(self) -> None:
        RUNS_ROOT.mkdir(parents=True, exist_ok=True)
        payload = {
            "runs": [
                {
                    "id": r.id,
                    "project_url": r.project_url,
                    "event_name": r.event_name,
                    "event_description": r.event_description,
                    "niche": r.niche,
                    "user_notes": r.user_notes,
                    "project_brief": r.project_brief,
                    "selected_agents": r.selected_agents,
                    "status": r.status,
                    "current_step": r.current_step,
                    "progress": r.progress,
                    "started_at": _iso(r.started_at),
                    "finished_at": _iso(r.finished_at) if r.finished_at else None,
                }
                for r in sorted(
                    self._runs.values(),
                    key=lambda x: x.started_at,
                    reverse=True,
                )
            ]
        }
        RUNS_INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
        RUNS_INDEX_PATH.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def _steps_for_run(self, run: RunRecord) -> list[tuple[str, str, int]]:
        selected = set(normalize_agent_steps(run.selected_agents))
        return [item for item in STEP_ORDER if item[0] in selected]

    def create_run(
        self,
        project_url: str,
        niche: str,
        notes: str = "",
        selected_agents: list[str] | None = None,
    ) -> RunRecord:
        with self._lock:
            if self._active_run_id and self._runs.get(self._active_run_id):
                active = self._runs[self._active_run_id]
                if active.status == "running":
                    raise ValueError(
                        "Уже выполняется другой запуск. Дождитесь завершения."
                    )

            run_id = str(uuid.uuid4())
            output_dir = RUNS_ROOT / run_id
            output_dir.mkdir(parents=True, exist_ok=True)

            agents = normalize_agent_steps(selected_agents)
            first_step = agents[0]

            record = RunRecord(
                id=run_id,
                project_url=project_url.strip(),
                event_name="Изучение проекта…",
                event_description="",
                niche=niche.strip(),
                user_notes=notes.strip(),
                selected_agents=agents,
                status="running",
                current_step=first_step,
                progress=2,
                output_dir=output_dir,
            )
            labels = ", ".join(agents)
            record.add_log(f"Запуск AI-команды: {labels}", agent="system")
            self._runs[run_id] = record
            self._active_run_id = run_id
            self._save_index()
            return record

    def get(self, run_id: str) -> RunRecord | None:
        return self._runs.get(run_id)

    def list_runs(self) -> list[RunRecord]:
        return sorted(
            self._runs.values(),
            key=lambda r: r.started_at,
            reverse=True,
        )

    def update_progress_from_files(self, run: RunRecord) -> None:
        """Sync progress from global output files during an active crew run."""
        steps = self._steps_for_run(run)
        if not steps:
            return
        progress = 5
        current_step: str | None = steps[0][0]
        total = len(steps)
        for index, (step, filename, _) in enumerate(steps):
            step_progress = int(10 + ((index + 1) / total) * 85)
            global_file = OUTPUT_DIR / filename
            if global_file.is_file():
                progress = step_progress
                current_step = step
                dest = run.output_path(filename)
                if not dest.exists() or dest.stat().st_mtime < global_file.stat().st_mtime:
                    shutil.copy2(global_file, dest)
        run.progress = progress
        run.current_step = current_step

    def finalize_success(self, run: RunRecord) -> None:
        self._copy_outputs(run)
        run.status = self._resolve_final_status(run)
        run.progress = 100
        run.current_step = None
        run.finished_at = _utc_now()
        run.add_log("Кампания завершена", agent="system")
        self._active_run_id = None
        self._save_index()

    def finalize_error(self, run: RunRecord, message: str) -> None:
        self._copy_outputs(run)
        run.error_message = message
        run.failed_step = run.current_step
        run.status = "error" if run.progress < 25 else "partial"
        run.finished_at = _utc_now()
        run.add_log(message, agent="system", level="error")
        self._active_run_id = None
        self._save_index()

    def _copy_outputs(self, run: RunRecord) -> None:
        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        for _, filename, _ in self._steps_for_run(run):
            src = OUTPUT_DIR / filename
            if src.is_file():
                shutil.copy2(src, run.output_path(filename))
        for path in sorted(OUTPUT_DIR.glob("crew_result_*.md"), reverse=True):
            shutil.copy2(path, run.output_path(path.name))
            shutil.copy2(path, run.output_path("crew_result_latest.md"))
            break
        for path in sorted(OUTPUT_DIR.glob("result_*.txt"), reverse=True):
            shutil.copy2(path, run.output_path(path.name))
            break

    def _resolve_final_status(self, run: RunRecord) -> str:
        steps = self._steps_for_run(run)
        files = [run.read_text_if_exists(filename) for _, filename, _ in steps]
        present = sum(1 for f in files if f)
        expected = len(steps)
        if present >= expected and expected > 0:
            return "success"
        if present >= 1:
            return "partial"
        return "error"

    def build_agents(self, run: RunRecord) -> list[dict[str, Any]]:
        steps = self._steps_for_run(run)
        step_index = {s: i for i, (s, _, _) in enumerate(steps)}
        current_idx = (
            step_index.get(run.current_step, -1)
            if run.current_step
            else len(steps) - 1
        )

        agents: list[dict[str, Any]] = []
        for step, filename, step_progress in steps:
            agent_id, name = AGENT_META[step]
            file_ok = run.output_path(filename).is_file()
            if run.status == "running":
                if file_ok:
                    status = "completed"
                    progress = 100
                elif step == run.current_step:
                    status = "running"
                    progress = max(10, run.progress - step_progress + 25)
                elif step_index.get(step, 99) < current_idx:
                    status = "completed"
                    progress = 100
                else:
                    status = "idle"
                    progress = 0
            elif run.status in ("success", "partial"):
                status = "completed" if file_ok else "error"
                progress = 100 if file_ok else 0
            else:
                status = "error"
                progress = 0

            agents.append(
                {
                    "id": step,
                    "name": name,
                    "status": status,
                    "progress": min(100, max(0, progress)),
                }
            )
        return agents


store = RunStore()
