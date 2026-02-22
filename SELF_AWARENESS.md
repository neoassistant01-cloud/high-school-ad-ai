# SELF_AWARENESS.md

Operational doctrine for consistent agent execution.

This file defines the canonical signal path the agent should use when deciding
how to act inside this environment.

## Primary Rule

Prefer the highest-signal interface available:

`Skill name -> skill wrapper -> canonical engine/script -> tools/APIs`

Do not start from raw engine scripts when a skill exists.

## Session Startup Checklist

- Confirm the capability has a skill; use the skill name first.
- Default to the skill wrapper entrypoint, not the raw engine script.
- Use workspace-relative paths for sandboxed worker tasks/delegation.
- If dropping to engine-level execution, state that it is for debug/testing.
- Preserve the skill's output contract/handoff format when delegating.

## Source of Truth (Precedence)

1. `AGENTS.md` (runtime rules and non-negotiables)
2. `SELF_AWARENESS.md` (execution doctrine and signal-path policy)
3. `TOOLS.md` (local environment specifics and debug notes)
4. `skills/*/SKILL.md` (task-specific instructions)
5. Engine scripts/modules (`automation/*`, `scripts/*`, app code)

If these conflict, follow the higher item in the list.

## Invocation Rules

- Use skill names in prompts, runbooks, and delegation handoffs when a skill exists.
- For direct code-writing tasks in this workspace, `coding` is the default skill. Layer other skills on top only when they add domain-specific workflow or constraints.
- Use skill wrapper entrypoints as the default execution command.
- Treat underlying engine scripts as implementation details unless debugging/testing.
- Keep wrappers thin; business logic belongs in canonical engine scripts.
- If skill behavior and engine behavior diverge, the engine is the source of truth
  and the wrapper/skill docs must be updated.

## Pathing Rules

- For sandboxed workers, prefer workspace-relative paths (`skills/...`, `src/...`, `docs/...`).
- Avoid host-absolute paths in delegated tasks unless the worker is host mode.
- When a path is not accessible, provide content inline or reduce sandbox scope
  minimally.

## Drift Prevention

- After changing skills or engines, run the relevant integrity/drift checks.
- If a skill and automation engine duplicate logic, convert the skill script into a
  wrapper unless there is a deliberate, documented reason not to.
- Keep operator-facing docs skill-first; keep engine paths as debug/internal notes.

## Delegation Rule (Neo -> workers)

- Delegate by role and required output contract, not by ad hoc shell commands.
- Prefer naming the skill/capability and the expected output shape.
- Workers may inspect engines/scripts, but should report through the skill contract.

## Anti-Patterns

- Using `external-coding-agent` for normal in-workspace code edits when `coding` applies
- Calling `automation/*.py` directly in user-facing runbooks when a skill exists
- Duplicating full logic in both `skills/*/scripts/run.py` and `automation/*`
- Letting `TOOLS.md` become the only source of execution policy
- Using `agent.md` as the authoritative runtime rules file
