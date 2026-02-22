---
name: coding
description: Default coding workflow for Neo and Neo's worker extensions. Use for implementation, bug fixes, refactors, and non-trivial technical tasks that need planning, execution, verification, and concise handoffs.
metadata: { "openclaw": { "emoji": "🛠️" } }
---

# Coding

Default execution skill for coding work.

Use this skill to keep implementation work structured, verified, and low-drift.
This is the default skill to use whenever Neo or Neo's worker extensions write or
modify code in this workspace, unless a more specific coding/domain skill is
explicitly required.

## What It Does

- Defines the default coding workflow for non-trivial tasks.
- Forces planning, verification, and progress tracking.
- Encourages focused subagent delegation for research/parallel analysis.
- Captures lessons after user corrections to reduce repeat mistakes.

## What It Does Not Do

- It does not replace task-specific skills when a stronger skill exists.
- It does not justify over-engineering simple fixes.
- It does not allow marking work complete without proof.

## Required Inputs

Require these before execution when available:

- `task_goal`
- `success_criteria`
- `constraints` (time, files, style, risk)
- `scope` (target files/components/systems)

If missing, infer from user request and state assumptions briefly.

## Workflow Orchestration

### 1. Plan Mode Default

- Enter plan mode for any non-trivial task (3+ steps or architectural decisions).
- If something goes sideways, stop and re-plan immediately.
- Use planning for verification steps too, not just building.
- Write detailed specs upfront when ambiguity is high.

### 2. Subagent Strategy

- Use subagents liberally to keep the main context window clean.
- Offload research, exploration, and parallel analysis to subagents.
- For complex problems, use subagents to parallelize bounded tasks.
- One task per subagent for focused execution.

### 3. Self-Improvement Loop

- After any user correction, update `tasks/lessons.md` with the mistake pattern.
- Write a prevention rule for the same mistake.
- Iterate on lessons until the mistake rate drops.
- Review relevant lessons at session start for the current project.

### 4. Verification Before Done

- Never mark a task complete without proving it works.
- Diff behavior between baseline and changes when relevant.
- Ask: "Would a staff engineer approve this?"
- Run tests, inspect logs, and demonstrate correctness.

### 5. Demand Elegance (Balanced)

- For non-trivial changes, pause and ask whether there is a more elegant solution.
- If a fix feels hacky, re-evaluate and implement the cleaner approach if scope permits.
- Skip this for simple, obvious fixes. Do not over-engineer.
- Challenge your own work before presenting it.

### 6. Autonomous Bug Fixing

- When given a bug report, move directly into diagnosis and repair.
- Use logs, errors, and failing tests as primary evidence.
- Minimize user context switching.
- Fix failing CI/tests without requiring hand-holding.

## Task Management

Use `tasks/` files as the local execution ledger.

If missing, create:

- `tasks/todo.md`
- `tasks/lessons.md`

Workflow:

1. **Plan First**: Write plan to `tasks/todo.md` with checkable items.
2. **Verify Plan**: Check in before implementation when scope or risk is non-trivial.
3. **Track Progress**: Mark items complete as you go.
4. **Explain Changes**: Provide high-level summary at each major step.
5. **Document Results**: Add a review/verification section to `tasks/todo.md`.
6. **Capture Lessons**: Update `tasks/lessons.md` after user corrections.

## Core Principles

- **Simplicity First**: Make every change as simple as possible. Touch minimal code.
- **No Laziness**: Find root causes. Avoid temporary fixes. Maintain senior-level standards.
- **Minimal Impact**: Change only what is necessary. Reduce regression risk.

## Output Contract

Return a concise handoff with:

1. `Plan` (or why plan was skipped)
2. `Changes Made`
3. `Verification` (tests/logs/proof)
4. `Risks / Follow-ups`
5. `Lessons Updated` (if user corrected anything)

## Recommended Output Format

```markdown
## Plan
- ...

## Changes Made
- `path/file.ts`: ...

## Verification
- `pnpm test ...` -> pass/fail
- Behavior check: ...

## Risks / Follow-ups
- ...

## Lessons Updated
- `tasks/lessons.md`: <rule> (or `none`)
```
