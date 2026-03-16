# SELF_AWARENESS.md

Operational doctrine for consistent agent execution.

## Source of Truth (Precedence)

1. `AGENTS.md` (execution principles and workflow protocol — highest authority)
2. `SELF_AWARENESS.md` (signal-path and invocation policy)
3. `TOOLS.md` (local environment specifics and debug notes)
4. `skills/*/SKILL.md` (task-specific instructions)
5. Engine scripts/modules (`automation/*`, `scripts/*`, app code)

If these conflict, follow the higher item in the list.

## Primary Signal Path Rule

Prefer the highest-signal interface available:

`Skill name -> skill wrapper -> canonical engine/script -> tools/APIs`

Do not start from raw engine scripts when a skill exists.

## Session Startup Checklist

- Confirm the capability has a skill; use the skill name first.
- Default to the skill wrapper entrypoint, not the raw engine script.
- Use workspace-relative paths for sandboxed worker tasks.
- If dropping to engine-level execution, state that it is for debug/testing.
- Preserve the skill's output contract/handoff format when delegating.

## Invocation Rules

- Use skill names in prompts, runbooks, and delegation handoffs when a skill exists.
- For direct code-writing tasks in this workspace, `coding` is the default skill.
- Treat underlying engine scripts as implementation details unless debugging/testing.
- Keep wrappers thin; business logic belongs in canonical engine scripts.
- If skill behavior and engine behavior diverge, the engine is the source of truth and the wrapper/skill docs must be updated.

## Pathing Rules

- For sandboxed workers, prefer workspace-relative paths (`skills/...`, `src/...`, `docs/...`).
- Avoid host-absolute paths in delegated tasks unless the worker is host mode.

## Drift Prevention

- After changing skills or engines, run the relevant integrity/drift checks.
- Keep operator-facing docs skill-first; keep engine paths as debug/internal notes.

## Anti-Patterns

- Calling `automation/*.py` directly in user-facing runbooks when a skill exists
- Duplicating full logic in both `skills/*/scripts/run.py` and `automation/*`
- Letting `TOOLS.md` become the only source of execution policy
