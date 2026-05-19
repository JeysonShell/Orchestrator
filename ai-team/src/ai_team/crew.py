"""Crew orchestration for the AI marketing team."""

from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path
from typing import Any, List

from crewai import Agent, Crew, Process, Task
from crewai.agents.agent_builder.base_agent import BaseAgent
from crewai.project import CrewBase, agent, crew, task
from crewai_tools import DallETool, SerperDevTool
from dotenv import load_dotenv

from ai_team.agent_steps import CANONICAL_AGENT_STEPS, STEP_TASK_CONTEXT, validate_agent_steps
from ai_team.tools.telegram_tool import TelegramNotifyTool

_STEP_BINDINGS: dict[str, tuple[str, str]] = {
    "seo": ("seo_specialist", "seo_task"),
    "design": ("designer", "design_task"),
    "smm": ("smm_specialist", "smm_task"),
    "sales": ("sales_agent", "sales_task"),
}

PROJECT_ROOT = Path(__file__).resolve().parents[2]
ENV_PATH = PROJECT_ROOT / ".env"
OUTPUT_DIR = PROJECT_ROOT / "output"

load_dotenv(ENV_PATH)


def _ensure_output_dir() -> Path:
    """Create the output directory if it does not exist."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    return OUTPUT_DIR


def _check_env_var(name: str) -> None:
    """Raise a clear error when a required environment variable is missing."""
    if not os.getenv(name):
        raise EnvironmentError(
            f"Missing required environment variable: {name}. "
            f"Add it to your .env file."
        )


@CrewBase
class AITeamCrew:
    """Marketing team crew: designer, SEO, SMM, and sales agents."""

    agents_config = "config/agents.yaml"
    tasks_config = "config/tasks.yaml"

    agents: List[BaseAgent]
    tasks: List[Task]

    def _create_serper_tool(self) -> SerperDevTool:
        """Initialize Serper search tool with env validation."""
        print("Initializing SerperDevTool...")
        _check_env_var("SERPER_API_KEY")
        return SerperDevTool()

    def _create_dalle_tool(self) -> DallETool:
        """Initialize DALL-E image tool with env validation."""
        print("Initializing DallETool...")
        _check_env_var("OPENAI_API_KEY")
        return DallETool()

    def _create_telegram_tool_optional(self) -> TelegramNotifyTool | None:
        """Return Telegram tool when credentials are configured."""
        if getattr(self, "_telegram_tool_resolved", False):
            return getattr(self, "_cached_telegram_tool", None)

        self._telegram_tool_resolved = True
        token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
        chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()

        if not token or not chat_id:
            print(
                "TelegramNotifyTool skipped "
                "(TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set)."
            )
            self._cached_telegram_tool = None
            return None

        print("TelegramNotifyTool enabled.")
        self._cached_telegram_tool = TelegramNotifyTool()
        return self._cached_telegram_tool

    def _build_agent_tools(self, *tools: object) -> list:
        """Combine required agent tools with optional Telegram notifications."""
        agent_tools: list = list(tools)
        telegram_tool = self._create_telegram_tool_optional()
        if telegram_tool is not None:
            agent_tools.append(telegram_tool)
        return agent_tools

    @agent
    def designer(self) -> Agent:
        print("Creating designer agent...")
        try:
            return Agent(
                config=self.agents_config["designer"],  # type: ignore[index]
                tools=self._build_agent_tools(self._create_dalle_tool()),
                verbose=True,
            )
        except Exception as exc:
            print(f"Failed to create designer agent: {exc}")
            raise

    @agent
    def seo_specialist(self) -> Agent:
        print("Creating SEO specialist agent...")
        try:
            return Agent(
                config=self.agents_config["seo_specialist"],  # type: ignore[index]
                tools=self._build_agent_tools(self._create_serper_tool()),
                verbose=True,
            )
        except Exception as exc:
            print(f"Failed to create SEO specialist agent: {exc}")
            raise

    @agent
    def smm_specialist(self) -> Agent:
        print("Creating SMM specialist agent...")
        try:
            return Agent(
                config=self.agents_config["smm_specialist"],  # type: ignore[index]
                tools=self._build_agent_tools(self._create_serper_tool()),
                verbose=True,
            )
        except Exception as exc:
            print(f"Failed to create SMM specialist agent: {exc}")
            raise

    @agent
    def sales_agent(self) -> Agent:
        print("Creating sales agent...")
        try:
            return Agent(
                config=self.agents_config["sales_agent"],  # type: ignore[index]
                tools=self._build_agent_tools(self._create_serper_tool()),
                verbose=True,
            )
        except Exception as exc:
            print(f"Failed to create sales agent: {exc}")
            raise

    @task
    def seo_task(self) -> Task:
        print("Configuring seo_task...")
        _ensure_output_dir()
        return Task(
            config=self.tasks_config["seo_task"],  # type: ignore[index]
            output_file=str(OUTPUT_DIR / "seo_task.md"),
        )

    @task
    def design_task(self) -> Task:
        print("Configuring design_task...")
        _ensure_output_dir()
        return Task(
            config=self.tasks_config["design_task"],  # type: ignore[index]
            output_file=str(OUTPUT_DIR / "design_task.md"),
        )

    @task
    def smm_task(self) -> Task:
        print("Configuring smm_task...")
        _ensure_output_dir()
        return Task(
            config=self.tasks_config["smm_task"],  # type: ignore[index]
            output_file=str(OUTPUT_DIR / "smm_task.md"),
        )

    @task
    def sales_task(self) -> Task:
        print("Configuring sales_task...")
        _ensure_output_dir()
        return Task(
            config=self.tasks_config["sales_task"],  # type: ignore[index]
            output_file=str(OUTPUT_DIR / "sales_task.md"),
        )

    @crew
    def crew(self) -> Crew:
        """Build the crew with sequential task execution."""
        print("Assembling AI team crew (sequential process)...")
        try:
            return Crew(
                agents=self.agents,
                tasks=self.tasks,
                process=Process.sequential,
                verbose=True,
            )
        except Exception as exc:
            print(f"Failed to assemble crew: {exc}")
            raise

    def run(self, inputs: dict[str, Any], agent_steps: list[str] | None = None) -> Any:
        """
        Run the crew with the given inputs and save the final summary.

        Expected input keys: project_url, project_brief, event_name,
        event_description, niche.

        agent_steps: subset of seo, design, smm, sales (default: all).
        """
        steps = validate_agent_steps(agent_steps or list(CANONICAL_AGENT_STEPS))
        return self.run_selected(inputs, steps)

    def run_selected(self, inputs: dict[str, Any], steps: list[str]) -> Any:
        """Run only the selected agents/tasks in canonical order."""
        ordered = validate_agent_steps(steps)
        print("Starting AI team crew run...")
        print(f"Agents: {', '.join(ordered)}")
        print(f"Inputs: {list(inputs.keys())}")

        _ensure_output_dir()
        self._clear_step_outputs(ordered)

        task_by_step: dict[str, Task] = {}
        tasks_list: list[Task] = []
        agents_list: list[Agent] = []
        agents_seen: set[int] = set()

        for step in ordered:
            agent_method_name, task_method_name = _STEP_BINDINGS[step]
            agent = getattr(self, agent_method_name)()
            task = getattr(self, task_method_name)()

            context_steps = [
                dep
                for dep in STEP_TASK_CONTEXT.get(step, ())
                if dep in ordered and dep in task_by_step
            ]
            if context_steps:
                task.context = [task_by_step[dep] for dep in context_steps]

            task_by_step[step] = task
            tasks_list.append(task)

            agent_key = id(agent)
            if agent_key not in agents_seen:
                agents_list.append(agent)
                agents_seen.add(agent_key)

        try:
            crew = Crew(
                agents=agents_list,
                tasks=tasks_list,
                process=Process.sequential,
                verbose=True,
            )
            result = crew.kickoff(inputs=inputs)
        except Exception as exc:
            print(f"Crew run failed: {exc}")
            raise

        print("Crew run completed successfully.")
        self._save_final_result(result)
        return result

    def _clear_step_outputs(self, steps: list[str]) -> None:
        """Remove stale output files for steps that will run."""
        filenames = {
            "seo": "seo_task.md",
            "design": "design_task.md",
            "smm": "smm_task.md",
            "sales": "sales_task.md",
        }
        for step in steps:
            path = OUTPUT_DIR / filenames[step]
            if path.is_file():
                path.unlink()

    def _save_final_result(self, result: Any) -> None:
        """Persist the combined crew result to output/."""
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            output_path = OUTPUT_DIR / f"crew_result_{timestamp}.md"
            raw_output = getattr(result, "raw", str(result))
            output_path.write_text(raw_output, encoding="utf-8")
            print(f"Final result saved to {output_path}")
        except Exception as exc:
            print(f"Warning: could not save final result: {exc}")
