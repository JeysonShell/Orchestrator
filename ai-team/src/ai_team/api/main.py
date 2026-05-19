"""FastAPI application for Маркетинг-Штаб."""

from __future__ import annotations

import os
from datetime import timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from ai_team.agent_steps import validate_agent_steps
from ai_team.api.runner import build_results_response, start_run_async
from ai_team.api.schemas import (
    CreateRunRequest,
    CreateRunResponse,
    LogEntry,
    RunDetailResponse,
    RunListItem,
    RunResultsResponse,
    SettingsStatusResponse,
    TelegramSettingsPatch,
)
from ai_team.api.settings_state import get_settings_status, set_telegram_enabled
from ai_team.api.store import store

app = FastAPI(title="Маркетинг-Штаб API", version="0.1.0")

_cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _format_duration_minutes(started, finished) -> str:
    if not finished:
        return "—"
    delta = finished - started
    minutes = max(1, int(delta.total_seconds() // 60))
    if minutes < 60:
        return f"{minutes} мин"
    hours = minutes // 60
    rem = minutes % 60
    return f"{hours} ч {rem} мин" if rem else f"{hours} ч"


def _map_list_status(status: str) -> str:
    mapping = {
        "success": "Успешно",
        "running": "Выполняется",
        "error": "Ошибка",
        "partial": "Частично готово",
        "idle": "Ожидание",
    }
    return mapping.get(status, status)


@app.post("/api/runs", response_model=CreateRunResponse)
def create_run(body: CreateRunRequest) -> CreateRunResponse:
    try:
        from ai_team.project_analyzer import _normalize_url

        _normalize_url(body.project_url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        selected = validate_agent_steps(body.selected_agents)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        record = store.create_run(
            body.project_url,
            body.niche,
            notes=(body.notes or "").strip(),
            selected_agents=selected,
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    start_run_async(record.id)
    return CreateRunResponse(run_id=record.id)


@app.get("/api/runs/{run_id}", response_model=RunDetailResponse)
def get_run(run_id: str) -> RunDetailResponse:
    run = store.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Запуск не найден")

    return RunDetailResponse(
        id=run.id,
        project_url=run.project_url,
        event_name=run.event_name,
        event_description=run.event_description,
        niche=run.niche,
        selected_agents=run.selected_agents,  # type: ignore[arg-type]
        status=run.status,  # type: ignore[arg-type]
        current_step=run.current_step,  # type: ignore[arg-type]
        progress=run.progress,
        started_at=run.started_at.astimezone(timezone.utc).isoformat(),
        finished_at=(
            run.finished_at.astimezone(timezone.utc).isoformat()
            if run.finished_at
            else None
        ),
        agents=store.build_agents(run),  # type: ignore[arg-type]
        error_message=run.error_message,
        failed_step=run.failed_step,  # type: ignore[arg-type]
    )


@app.get("/api/runs/{run_id}/logs", response_model=list[LogEntry])
def get_run_logs(run_id: str) -> list[LogEntry]:
    run = store.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Запуск не найден")
    return run.logs  # type: ignore[return-value]


@app.get("/api/runs/{run_id}/results", response_model=RunResultsResponse)
def get_run_results(run_id: str) -> RunResultsResponse:
    try:
        data = build_results_response(run_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Запуск не найден") from exc
    return RunResultsResponse(**data)


@app.get("/api/runs", response_model=list[RunListItem])
def list_runs() -> list[RunListItem]:
    items: list[RunListItem] = []
    for run in store.list_runs():
        items.append(
            RunListItem(
                id=run.id,
                date=run.started_at.astimezone(timezone.utc).isoformat(),
                event_name=run.event_name,
                niche=run.niche,
                status=_map_list_status(run.status),
                duration=_format_duration_minutes(run.started_at, run.finished_at),
            )
        )
    return items


@app.get("/api/settings/status", response_model=SettingsStatusResponse)
def settings_status() -> SettingsStatusResponse:
    return SettingsStatusResponse(**get_settings_status())


@app.patch("/api/settings/telegram", response_model=SettingsStatusResponse)
def patch_telegram_settings(body: TelegramSettingsPatch) -> SettingsStatusResponse:
    status = set_telegram_enabled(body.enabled)
    if body.enabled and not (status["telegram_bot"] and status["telegram_chat"]):
        raise HTTPException(
            status_code=400,
            detail="Укажите TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в .env на сервере",
        )
    return SettingsStatusResponse(**status)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


def main() -> None:
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(
        "ai_team.api.main:app",
        host=os.getenv("HOST", "0.0.0.0"),
        port=port,
        reload=os.getenv("API_RELOAD", "false").lower() == "true",
    )


if __name__ == "__main__":
    main()
