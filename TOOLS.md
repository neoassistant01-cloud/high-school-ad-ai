# TOOLS.md - Local Tool Notes

This file is for local, environment-specific operating notes.

Skills define how tools work. `TOOLS.md` records what is unique to this setup so
main and sub-agents can operate consistently.

## Runtime context

- Workspace repo: `/opt/openclaw`
- Swarm roles in use: `Neo` (orchestrator), `Scout`, `Sage`, `Forge`
- Keep secrets out of this file. Store secrets in OpenClaw config/env instead.

## Why this file matters

- Sub-agents inherit `AGENTS.md` + `TOOLS.md` context.
- Put machine-specific tool usage details here, not in shared skills.
- Update this file when your local setup changes (hosts, aliases, paths, devices).

## Signal Path Alignment

- Execution doctrine lives in `SELF_AWARENESS.md`.
- This file should stay local/operational: record machine specifics, debug paths,
  and runbooks that implement the doctrine.
- Keep runbooks skill-first when a skill exists; list raw engine/script paths as
  debug/internal notes.

## Local paths (fill in / keep current)

- Primary workspace: `/opt/openclaw`
- Agent workspace (custom skills): `/root/.openclaw/workspace/skills`
- Logs directory: `<set me>`
- Session logs path pattern: `~/.openclaw/agents/<agentId>/sessions/*.jsonl`

## Skills paths

- **Custom skills** (canonical): `/root/.openclaw/workspace/skills/` — user's personal automation (saas-factory, momentum-builder, trading-desk, etc.)
- **Core skills**: `/opt/openclaw/skills/` — shipped with OpenClaw repo

**Runtime precedence** (highest wins):
`extra < bundled < managed < agents-personal < agents-project < workspace`

Workspace skills (`/root/.openclaw/workspace/skills/`) have highest priority — they override all others if names conflict.

### Skill Index

A unified skill index is maintained at `/root/.openclaw/workspace/skills-index.json`.

**Commands:**
```bash
# Build/update index
node /root/.openclaw/workspace/skills-indexer.js build

# List all skills
node /root/.openclaw/workspace/skills-indexer.js list

# Find specific skill
node /root/.openclaw/workspace/skills-indexer.js find <name>

# Auto-rebuild on changes (watcher)
node /root/.openclaw/workspace/skills-watcher.js
```

**Index Features:**
- Manifest-driven: prioritizes `manifest.json` > `_meta.json` > `SKILL.md`
- Shadowing: user skills override core skills with same name
- Cached: O(1) lookups via JSON cache
- Auto-rebuild: Use watcher for automatic index updates on file changes

**Architecture:**
- **Indexer** provides the map of available skills (discovery/cataloging)
- **Runtime** applies the policy of execution (precedence/shadowing)

- Older personal workspaces may reference legacy files such as `Todo.md`,
  `Progress-log.md`, or `.openclaw/memory-policy.md`.
- Treat those as migration-time references only. Root `AGENTS.md`,
  `IDENTITY.md`, `SOUL.md`, `SELF_AWARENESS.md`, and `TOOLS.md` are the active
  runtime doctrine in this workspace.

## Local command preferences

- Package manager: `pnpm`
- Preferred TS runner: `bun`
- Search tool: `rg`
- JSON inspection: `jq`

## Sandbox pathing (important for sub-agents)

- Sandboxed agents do not read host absolute paths like `/opt/openclaw/...` even when workspace access is enabled.
- Use workspace-relative paths in prompts/tasks (`skills/...`, `src/...`, `docs/...`) so they resolve inside the sandbox mirror.
- If a sub-agent still cannot access a file, provide the content inline or relax only the minimum required sandbox setting.

## Common checks (local)

- Skills changed but not picked up: confirm skills watcher is enabled, then start a
  new turn/session.
- Gateway health: `openclaw channels status --probe`
- Port check: `ss -ltnp | rg 18789`
- Gateway logs: `tail -n 120 /tmp/openclaw-gateway.log`

## Swarm operating notes (local overrides)

### Neo (orchestrator)

- Use this section for your local defaults (model, thinking, escalation rules).
- Record which tasks should always be delegated vs handled inline.

### Scout (data scraping)

- Add approved data sources, rate limits, auth notes, and output schema shortcuts.
- Add any local scraping tooling/bin paths used in this environment.

### Sage (code review)

- Add preferred review scope defaults and severity threshold conventions.
- Add repo-specific commands for diffing, test runs, and static checks.

### Forge (content synthesis)

- Add target audiences, style defaults, and output templates you reuse locally.

## Hosts / aliases / devices (placeholders)

- SSH aliases: `<set me>`
- Test machines/nodes: `<set me>`
- Messaging channel IDs/names used for ops: `<set me>`

## Do not put here

- API keys / tokens
- Personal phone numbers
- Production secrets
- Anything you would not want copied into a prompt
