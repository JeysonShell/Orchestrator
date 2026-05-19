"""Pre-crew project page research."""

from __future__ import annotations

from ai_team.project_analyzer import analyze_project_url
from ai_team.api.store import RunRecord


def research_project_for_run(run: RunRecord, extra_notes: str = "") -> dict[str, str]:
  """Fetch project URL, update run fields, save brief artifact."""
  run.add_log(f"Изучаем страницу: {run.project_url}", agent="system")
  run.progress = 3

  data = analyze_project_url(run.project_url, extra_notes=extra_notes)

  run.event_name = data["event_name"]
  run.event_description = data["event_description"]
  run.project_brief = data["project_brief"]
  run.project_url = data["project_url"]

  brief_path = run.output_path("project_brief.md")
  brief_path.write_text(
    f"# Бриф проекта\n\n{run.project_brief}\n",
    encoding="utf-8",
  )

  run.add_log(
    f"Страница изучена: «{run.event_name[:80]}»",
    agent="system",
  )
  run.progress = 8
  return data
