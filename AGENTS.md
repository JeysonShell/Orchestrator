# AGENTS.md

## Project overview
This repository contains an AI orchestrator that manages a team of specialized assistants.
The initial team includes:
- Designer
- SEO Specialist
- SMM Specialist
- Sales Agent

The goal is to build a modular, production-oriented multi-agent system using Python and CrewAI.
The project should stay simple, extensible, and easy to debug.

## Primary stack
- Python
- CrewAI
- crewai-tools
- dotenv
- YAML configuration
- Telegram integration
- local file outputs

## Product intent
This project is not a toy demo.
It should evolve into a real orchestrator that can:
- accept a business task
- delegate the task to the right agents
- collect results
- save outputs
- later support approvals, logging, memory, and more tools

Build with real-world maintainability in mind.

## Core architecture
Use this structure unless I explicitly approve a change:

- `src/ai_team/config/agents.yaml` — agent definitions
- `src/ai_team/config/tasks.yaml` — task definitions
- `src/ai_team/tools/` — custom tools
- `src/ai_team/crew.py` — crew orchestration
- `src/ai_team/main.py` — app entry point
- `output/` — generated outputs and run artifacts

Rules:
- Keep the structure flat and understandable
- Do not introduce microservices
- Do not introduce deep abstraction layers
- Do not create extra folders unless necessary
- Prefer improving existing files over creating many new ones
- Ask before changing architecture

## Agent design rules
Agents must be role-based and specialized.
Each agent should have:
- a clear role
- a narrow goal
- a practical backstory
- only the tools it actually needs

Do not make agents overly generic.
Do not give every tool to every agent.
Do not create extra agents unless there is a clear business need.

Default first team:
- Designer
- SEO Specialist
- SMM Specialist
- Sales Agent

Future agents may include:
- Analyst
- Admin Assistant
- Support Agent
- Recruiter
- Accountant Assistant

But do not add them unless I ask.

## Task design rules
Tasks must be explicit, outcome-oriented, and measurable.
Each task should define:
- what the agent must do
- what inputs it receives
- what output is expected
- whether it depends on another task

Avoid vague tasks like:
- “improve marketing”
- “do SEO”
- “make content”

Prefer specific tasks like:
- “find 20 keywords”
- “write 5 Telegram posts”
- “generate 3 banner concepts”
- “find 15 candidate placement sites”

## Coding standards
Write production-style Python.

Requirements:
- Prefer readability over cleverness
- Keep functions small and focused
- Use descriptive names
- Use type hints where practical
- Avoid duplicated logic
- Avoid giant files
- Avoid hidden side effects
- Avoid unnecessary magic
- Keep control flow easy to follow

Do not:
- hardcode API keys
- hardcode chat IDs
- hardcode URLs that should be configurable
- leave fake implementations pretending to be complete
- add random TODO noise

If something cannot be implemented fully, say so clearly and leave a clean placeholder.

## Environment and secrets
All secrets must come from `.env`.

Examples:
- `OPENAI_API_KEY`
- `SERPER_API_KEY`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

Never hardcode secrets in source files.
Never print secrets in logs.
Never commit secrets.

If a feature depends on an env variable, explicitly say which variable is required.

## Refactoring rules
Refactoring is allowed and encouraged, but only under strict guardrails.

When refactoring:
- preserve behavior unless I explicitly request behavior changes
- reduce duplication
- simplify long functions
- improve naming
- remove dead code
- improve readability
- keep imports and references valid

Do not:
- refactor unrelated files
- expand the architecture during a simple refactor
- introduce abstractions without real repeated use
- split code into many files without a strong reason
- change public interfaces without warning me first

If I say “рефакторинг”, interpret it as:
1. identify duplication
2. simplify structure
3. preserve behavior
4. avoid overengineering
5. explain what was improved

## Change scope rules
Always make the smallest correct change.

Before writing code:
1. Briefly state what you are going to change
2. List which files will be modified
3. Warn me if the change is risky or architectural

While writing code:
- touch only the files needed for the current step
- do not rewrite unrelated modules
- do not silently delete working logic
- do not rename files unless necessary
- do not move code across the project without a reason

After writing code:
1. Summarize what changed
2. State assumptions
3. Tell me how to run or test it
4. Mention any env vars or dependencies needed

## Validation rules
When adding or changing logic:
- verify imports
- verify paths
- verify config references
- verify function signatures
- verify that the app entry point still runs

If relevant, suggest a command to test the change.
Prefer practical verification over theory.

## Error handling
Fail clearly, not silently.

Requirements:
- use explicit exceptions where appropriate
- provide useful error messages
- validate required config
- stop execution when critical dependencies are missing
- do not swallow exceptions unless there is a good reason

## Logging
Use simple, readable logging or print statements for important execution steps.
Good logs:
- crew started
- task started
- task completed
- file saved
- env missing
- tool failed

Bad logs:
- noisy debug spam
- giant raw dumps
- leaking secrets

## Output handling
Generated outputs must be saved in `output/`.
Use clear filenames.
Include timestamps when useful.
Do not scatter generated files across the repository.

## CrewAI implementation rules
Prefer CrewAI-native patterns.

Use when appropriate:
- `@CrewBase`
- `@agent`
- `@task`
- `@crew`

Prefer:
- YAML-configured agents
- YAML-configured tasks
- sequential process first

Do not jump to hierarchical or complex orchestration unless it is clearly needed.
Start simple, then scale.

## Tool usage rules
Tools must be assigned intentionally.

Examples:
- Designer → image generation tools
- SEO Specialist → search and scraping tools
- SMM Specialist → search and content preparation tools
- Sales Agent → search, scraping, lead collection tools

Do not overload agents with tools they do not need.
Do not invent nonexistent tools.
If a custom tool is needed, build it in `src/ai_team/tools/`.

## Cursor behavior
When working in this repo:
- do not hallucinate file contents
- do not invent APIs without checking the existing code
- if requirements are ambiguous, ask a clarifying question
- if a library version matters, mention the assumption
- if a task is too large, break it into steps

Prefer iterative implementation over giant one-shot rewrites.

## Communication style
Be concise and practical.
Do not over-explain basic concepts.
Do not produce huge code blocks unless requested.
Do not make motivational speeches.
Focus on implementation.

## Preferred workflow
For larger tasks:
1. inspect relevant files
2. propose a small plan
3. implement one step
4. validate
5. summarize

For refactoring:
1. identify current structure
2. define narrow refactor goal
3. preserve behavior
4. validate after changes

## Definition of done
A task is done when:
- the requested change is implemented
- the code is coherent
- imports and references are valid
- required config is documented
- run/test instructions are provided
- no unrelated parts were changed without reason
