# HEARTBEAT.md

> Repo-local OpenClaw source-repo context file. Not the runtime agent workspace source of truth; use your configured workspace `HEARTBEAT.md` instead.

# Keep this file empty (or with only comments) to skip heartbeat API calls.

# Add tasks below when you want the agent to check something periodically.

## Audit Task (Code Review)

Check for pending audit: if /root/.openclaw/audit-pending.txt exists:

1. Read the file (format: full_path|relative_path|index)
2. Read and analyze the file content using architecture/code review
3. Write findings to Notion "Audit Agents" page
4. Update /root/.openclaw/audit-state.json with new index (last_index = index from pending file)
5. Delete /root/.openclaw/audit-pending.txt

## Security & Reliability Audit Task

Check for pending security audit: if /root/.openclaw/audit-security-pending.txt exists:

1. Read the file (format: full_path|relative_path|index)
2. Read and analyze the file content for failure modes, security risks, error handling
3. Write findings to Notion "Audit Agents" page (tag as "Security/Reliability Review")
4. Update /root/.openclaw/audit-security-state.json with new index
5. Delete /root/.openclaw/audit-security-pending.txt

## Code Quality & Maintainability Audit Task

Check for pending quality audit: if /root/.openclaw/audit-quality-pending.txt exists:

1. Read the file (format: full_path|relative_path|index)
2. Read and analyze the file content for code quality, readability, cognitive load, convention drift
3. Write findings to Notion "Audit Agents" page (tag as "Code Quality Review")
4. Update /root/.openclaw/audit-quality-state.json with new index
5. Delete /root/.openclaw/audit-quality-pending.txt
