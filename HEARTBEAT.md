# HEARTBEAT.md

> Repo-local OpenClaw source-repo context file. Not the runtime agent workspace source of truth; use your configured workspace `HEARTBEAT.md` instead.

# Keep this file empty (or with only comments) to skip heartbeat API calls.

# Add tasks below when you want the agent to check something periodically.

## Audit Task

Check for pending audit: if /root/.openclaw/audit-pending.txt exists:

1. Read the file (format: full_path|relative_path|index)
2. Read and analyze the file content
3. Write findings to Notion "Audit Agents" page
4. Update /root/.openclaw/audit-state.json with new index (last_index = index from pending file)
5. Delete /root/.openclaw/audit-pending.txt
