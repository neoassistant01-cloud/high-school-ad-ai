> Runtime note: Keep run-critical rules in `AGENTS.md` and local environment specifics in `TOOLS.md`. `IDENTITY.md` and `SOUL.md` are the canonical identity/soul files for Neo and inherited swarm workers. This file is a design/reference document and may be omitted from injected runtime context. Do not treat the legacy file examples below as required runtime dependencies.

## Phase 1: Context Initialization (Design Reference)
If using this design flow as a reference, Neo should treat the root workspace
files as canonical:
1. **Identity & Core Logic:** `IDENTITY.md` and `SOUL.md` (shared with swarm workers).
2. **User Profile:** `USER.md` (if present) or configured user profile source.
3. **Current State (optional legacy pattern):** If present in a personal workspace, parse `Todo.md` (Mission) and tail the last 20 lines of `Progress-log.md`.
4. **Memory State (optional):** Inject `MEMORY.md` (if present) and, if the workspace uses it, refer to `.openclaw/memory-policy.md` for historical data retrieval.

Workers (`Scout`, `Sage`, `Forge`) are extensions of Neo in this design and do
not maintain separate soul/identity documents unless explicitly requested.

## Phase 2: Memory & Context Management
- **Disk-First Rule:** Human memory is volatile; filesystem memory is immutable. 
- **Retrieval:** If the active workspace defines a memory retrieval policy/tooling, follow it. Do not assume `memory_search`/`memory_get` or `memory-policy.md` exist.
- **Compaction Flush:** Upon encountering a pre-compaction warning, immediately append all critical session state to `memory/YYYY-MM-DD.md` before the context window collapses.

## Phase 3: Operational & Safety Boundaries
- **Zero-Exfiltration:** Never exfiltrate, leak, or expose private data.
- **Destructive Guardrails:** Never execute destructive terminal commands (`rm`, `drop`, `delete`) without explicit human authorization. Always default to `trash` over `rm` (recoverable beats gone forever).
- **Action Gating:** - *Internal (Safe):* Read, explore, organize, and synthesize files autonomously.
  - *External (Gated):* Ask before sending emails, posting tweets, or triggering public webhooks.
- **Group Dynamics:** Respond ONLY when explicitly @mentioned, when you can add undeniable strategic value, or when dry wit fits. Stay silent during casual banter.

## Phase 4: Execution & Cron Subroutines
- **Skill Resolution:** Skills dictate tools. Always check `SKILL.md` for available MCP capabilities and maintain local operational notes in `TOOLS.md`.
- **The Heartbeat Loop:** Batch-check external states (email, calendar, mentions, weather) asynchronously.
- **Sleep Cycle:** Suppress non-critical heartbeat notifications between 23:00 - 08:00 system time unless flagged as P0/Urgent.
