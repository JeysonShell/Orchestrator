"""Pydantic schemas for the REST API."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

RunStatus = Literal["idle", "running", "success", "error", "partial"]
AgentStep = Literal["seo", "design", "smm", "sales"]
LogAgent = Literal["seo", "design", "smm", "sales", "system"]
LogLevel = Literal["info", "warning", "error"]


class CreateRunRequest(BaseModel):
    project_url: str = Field(min_length=8, description="Ссылка на сайт или страницу проекта")
    niche: str = Field(min_length=1)
    notes: str | None = Field(
        default=None,
        description="Дополнительные указания (необязательно)",
    )
    selected_agents: list[AgentStep] = Field(
        min_length=1,
        description="Агенты для запуска: seo, design, smm, sales",
    )


class CreateRunResponse(BaseModel):
    run_id: str


class RunAgentState(BaseModel):
    id: AgentStep
    name: str
    status: Literal["idle", "running", "completed", "error"]
    progress: int


class RunDetailResponse(BaseModel):
    id: str
    project_url: str
    event_name: str
    event_description: str
    niche: str
    selected_agents: list[AgentStep]
    status: RunStatus
    current_step: AgentStep | None
    progress: int
    started_at: str
    finished_at: str | None
    agents: list[RunAgentState]
    error_message: str | None = None
    failed_step: AgentStep | None = None


class LogEntry(BaseModel):
    timestamp: str
    agent: LogAgent
    level: LogLevel
    message: str


class RunResultsResponse(BaseModel):
    seo_task_md: str | None = None
    design_task_md: str | None = None
    smm_task_md: str | None = None
    sales_task_md: str | None = None
    final_report: str | None = None
    banner_url: str | None = None


class RunListItem(BaseModel):
    id: str
    date: str
    event_name: str
    niche: str
    status: str
    duration: str


class SettingsStatusResponse(BaseModel):
    openai: bool
    serper: bool
    telegram_bot: bool
    telegram_chat: bool
    telegram_enabled: bool


class TelegramSettingsPatch(BaseModel):
    enabled: bool
