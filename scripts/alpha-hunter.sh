#!/bin/bash
# Alpha Hunter Cron - Searches for opportunities aligned with Permissionless Empire goals
# Run frequency: Every 6 hours

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../logs/alpha-hunter.log"
RESULTS_DIR="$SCRIPT_DIR/../data/alpha-opportunities"

mkdir -p "$RESULTS_DIR"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M')] $1" | tee -a "$LOG_FILE"
}

# Search queries aligned with our goals
QUERIES=(
    "crypto airdrop opportunities 2026"
    "micro SaaS business ideas low competition 2026"
    "passive income ideas automated 2026"
    "AI agent business opportunities 2026"
    "DeFi yield farming opportunities this week"
)

log "=== Starting Alpha Hunter ==="

# Source standard API key sourcing pattern
source /opt/openclaw/scripts/env-source.sh

# Check for Tavily API key
if [ -z "$TAVILY_API_KEY" ]; then
    log "ERROR: TAVILY_API_KEY not found"
    exit 1
fi

export TAVILY_API_KEY

TIMESTAMP=$(date '+%Y%m%d-%H%M')
ALL_RESULTS=""

for query in "${QUERIES[@]}"; do
    log "Searching: $query"
    
    # Run search and capture output
    result=$(node /root/.openclaw/workspace/skills/tavily-search/scripts/search.mjs "$query" -n 5 2>&1)
    
    # Check if result contains JSON or is markdown
    if echo "$result" | jq -e . >/dev/null 2>&1; then
        # Valid JSON - save individual result
        echo "$result" > "$RESULTS_DIR/${TIMESTAMP}_$(echo "$query" | sed 's/ /_/g' | cut -c1-40).json"
        
        # Extract titles for summary
        titles=$(echo "$result" | jq -r '.results[:3] | .[] | .title' 2>/dev/null | head -3)
        log "  -> Found: $(echo "$result" | jq -r '.results_count') results"
        log "  -> Top: $titles"
        
        ALL_RESULTS+="### $query\n$result\n\n"
    else
        # Markdown format - extract key info
        log "  -> Processing markdown response..."
        echo "$result" > "$RESULTS_DIR/${TIMESTAMP}_$(echo "$query" | sed 's/ /_/g' | cut -c1-40).txt"
        
        # Extract source titles
        titles=$(echo "$result" | grep -E "^https?://" | head -3)
        log "  -> Sources found"
        log "  -> $titles"
        
        ALL_RESULTS+="### $query\n$result\n\n"
    fi
    
    # Small delay between queries
    sleep 2
done

# Save consolidated results
echo -e "$ALL_RESULTS" > "$RESULTS_DIR/consolidated_${TIMESTAMP}.txt"

# Keep only last 7 days of results
find "$RESULTS_DIR" -name "*.json" -mtime +7 -delete 2>/dev/null
find "$RESULTS_DIR" -name "*.txt" -mtime +7 -delete 2>/dev/null

log "=== Alpha Hunter Complete ==="
log "Results saved to: $RESULTS_DIR"
