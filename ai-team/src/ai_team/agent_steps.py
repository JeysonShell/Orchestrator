"""Canonical agent steps for campaign runs."""

from __future__ import annotations

CANONICAL_AGENT_STEPS: tuple[str, ...] = ("seo", "design", "smm", "sales")

STEP_LABELS_RU: dict[str, str] = {
    "seo": "SEO",
    "design": "Дизайн",
    "smm": "SMM",
    "sales": "Продажи",
}

# Optional upstream steps whose task output is passed as context
STEP_TASK_CONTEXT: dict[str, tuple[str, ...]] = {
    "smm": ("seo", "design"),
    "sales": ("seo",),
}


def normalize_agent_steps(steps: list[str] | None) -> list[str]:
    """Return ordered unique steps; default all if empty."""
    if not steps:
        return list(CANONICAL_AGENT_STEPS)
    seen: set[str] = set()
    ordered: list[str] = []
    for step in CANONICAL_AGENT_STEPS:
        if step in steps and step not in seen:
            ordered.append(step)
            seen.add(step)
    return ordered


def validate_agent_steps(steps: list[str]) -> list[str]:
    """Validate and return normalized steps; raise ValueError if invalid."""
    if not steps:
        raise ValueError("Выберите хотя бы одного агента.")
    unknown = [s for s in steps if s not in CANONICAL_AGENT_STEPS]
    if unknown:
        raise ValueError(f"Неизвестные агенты: {', '.join(unknown)}")
    normalized = normalize_agent_steps(steps)
    if not normalized:
        raise ValueError("Выберите хотя бы одного агента.")
    return normalized
