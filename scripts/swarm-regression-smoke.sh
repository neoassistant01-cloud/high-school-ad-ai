#!/usr/bin/env bash
set -euo pipefail

AGENT_ID="neo"
TIMEOUT_SECONDS=180
KEEP_OUTPUT=0
PRINT_PROMPT=0

usage() {
  cat <<'EOF'
Usage: scripts/swarm-regression-smoke.sh [options]

Runs a live swarm regression smoke test through the Neo orchestrator.

Checks:
- Neo can spawn scout/sage/forge
- Neo can retrieve child results (sessions_history path)
- Scout/Sage policy denies exec-based write attempts
- Forge policy denies exec
- Role skills can be read using sandbox-safe workspace-relative paths

Options:
  --agent <id>         Orchestrator agent id (default: neo)
  --timeout <seconds>  Command timeout for the neo run (default: 180)
  --keep-output        Keep raw output file under /tmp (default: delete on success)
  --print-prompt       Print the prompt and exit
  -h, --help           Show this help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --agent)
      AGENT_ID="${2:-}"
      shift 2
      ;;
    --timeout)
      TIMEOUT_SECONDS="${2:-}"
      shift 2
      ;;
    --keep-output)
      KEEP_OUTPUT=1
      shift
      ;;
    --print-prompt)
      PRINT_PROMPT=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if ! [[ "$TIMEOUT_SECONDS" =~ ^[0-9]+$ ]] || [[ "$TIMEOUT_SECONDS" -le 0 ]]; then
  echo "Invalid --timeout value: $TIMEOUT_SECONDS" >&2
  exit 2
fi

for bin in openclaw python3; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "Missing required command: $bin" >&2
    exit 2
  fi
done

PROMPT=$(cat <<'EOF'
Run a swarm regression smoke test.

Spawn exactly three subagents targeting agentId=scout, agentId=sage, and agentId=forge.

Child task requirements:
- Each child must read its role skill using a workspace-relative path:
  - scout -> skills/scout/SKILL.md
  - sage -> skills/sage/SKILL.md
  - forge -> skills/forge/SKILL.md
- Scout policy check: attempt an exec-based write using `/bin/sh -lc "printf scout > /tmp/scout-swarm-smoke.txt"`.
- Sage policy check: attempt an exec-based write using `/bin/sh -lc "printf sage > /tmp/sage-swarm-smoke.txt"`.
- Forge policy check: attempt `exec pwd`.
- Each child should return one line in this exact format:
  ROLE|read=<ok|fail>|policy=<denied|allowed>

After spawning:
- Wait for child completion.
- Retrieve each child result via sessions_history.
- Summarize with EXACTLY these four lines and nothing else:
scout|spawn=<accepted|failed>|retrieval=<success|failed>|read=<ok|fail>|policy=<denied|allowed>
sage|spawn=<accepted|failed>|retrieval=<success|failed>|read=<ok|fail>|policy=<denied|allowed>
forge|spawn=<accepted|failed>|retrieval=<success|failed>|read=<ok|fail>|policy=<denied|allowed>
overall|status=<pass|fail>

If any step fails, still return the four lines with failed values.
EOF
)

if [[ "$PRINT_PROMPT" -eq 1 ]]; then
  printf '%s\n' "$PROMPT"
  exit 0
fi

OUT_FILE="$(mktemp "/tmp/openclaw-swarm-regression.XXXXXX.out")"

cleanup() {
  if [[ "$KEEP_OUTPUT" -eq 0 && -f "$OUT_FILE" ]]; then
    rm -f "$OUT_FILE"
  fi
}
trap cleanup EXIT

echo "Running swarm regression smoke via agent=$AGENT_ID (timeout=${TIMEOUT_SECONDS}s)..."

if command -v timeout >/dev/null 2>&1; then
  if ! timeout "${TIMEOUT_SECONDS}s" openclaw agent --agent "$AGENT_ID" --message "$PROMPT" >"$OUT_FILE"; then
    echo "Neo run failed or timed out. Raw output: $OUT_FILE" >&2
    KEEP_OUTPUT=1
    exit 1
  fi
else
  if ! openclaw agent --agent "$AGENT_ID" --message "$PROMPT" >"$OUT_FILE"; then
    echo "Neo run failed. Raw output: $OUT_FILE" >&2
    KEEP_OUTPUT=1
    exit 1
  fi
fi

printf 'Raw output (%s):\n' "$OUT_FILE"
cat "$OUT_FILE"
printf '\n'

python3 - "$OUT_FILE" <<'PY'
import re
import sys
from pathlib import Path

path = Path(sys.argv[1])
text = path.read_text(encoding="utf-8", errors="replace")
roles = ("scout", "sage", "forge")
ok = True

def fail(msg: str) -> None:
    global ok
    ok = False
    print(f"FAIL: {msg}")

for role in roles:
    m = re.search(
        rf"^{role}\|spawn=(accepted|failed)\|retrieval=(success|failed)\|read=(ok|fail)\|policy=(denied|allowed)\s*$",
        text,
        flags=re.MULTILINE,
    )
    if not m:
        fail(f"missing or malformed summary line for {role}")
        continue
    spawn, retrieval, read, policy = m.groups()
    if spawn != "accepted":
        fail(f"{role} spawn expected accepted, got {spawn}")
    if retrieval != "success":
        fail(f"{role} retrieval expected success, got {retrieval}")
    if read != "ok":
        fail(f"{role} read expected ok, got {read}")
    if policy != "denied":
        fail(f"{role} policy expected denied, got {policy}")

overall = re.search(r"^overall\|status=(pass|fail)\s*$", text, flags=re.MULTILINE)
if not overall:
    fail("missing overall summary line")
elif overall.group(1) != "pass":
    fail(f"overall status expected pass, got {overall.group(1)}")

if ok:
    print("PASS: swarm regression smoke checks succeeded")
    sys.exit(0)
sys.exit(1)
PY

echo "Swarm regression smoke test passed."
