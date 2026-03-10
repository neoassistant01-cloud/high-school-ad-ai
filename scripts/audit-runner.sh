#!/bin/bash
# Audit Runner - queues next file for audit (Neo picks up on heartbeat)

REPO_DIR="/root/zero1"
TARGET_BRANCH="biblelot"
STATE_FILE="/root/.openclaw/audit-state.json"
PENDING_FILE="/root/.openclaw/audit-pending.txt"

# Ensure on correct branch and pull latest
cd "$REPO_DIR"
git checkout "$TARGET_BRANCH" 2>/dev/null || true
git pull origin "$TARGET_BRANCH" 2>/dev/null || true

# Initialize file list if missing
if [[ ! -f "$STATE_FILE" ]]; then
    echo "📁 Building file list..."
    find "$REPO_DIR" \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \) 2>/dev/null | grep -v node_modules | grep -v .next > /tmp/audit-files.txt
    echo "{\"last_index\": -1, \"total_files\": $(wc -l < /tmp/audit-files.txt)}" > "$STATE_FILE"
    echo "✅ Initialized with $(wc -l < /tmp/audit-files.txt) files"
fi

# Get current index
current_index=$(jq -r '.last_index' "$STATE_FILE")
total_files=$(jq -r '.total_files' "$STATE_FILE")
next_index=$((current_index + 1))

# Check if complete
if [[ $next_index -ge $total_files ]]; then
    echo "🎉 All files audited! Resetting..."
    echo "{\"last_index\": -1, \"total_files\": $total_files}" > "$STATE_FILE"
    exit 0
fi

# Get file to audit
file_to_audit=$(sed -n "$((next_index + 1))p" /tmp/audit-files.txt)
relative_path="${file_to_audit#/root/zero1/}"

# Write pending audit task
echo "$file_to_audit|$relative_path|$next_index" > "$PENDING_FILE"

echo "📝 Queued file $((next_index + 1))/$total_files: $relative_path"
echo "Next audit will pick up from: $PENDING_FILE"
