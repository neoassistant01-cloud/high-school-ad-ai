#!/bin/bash
# Standard API Key Sourcing Script
# Sources API keys from environment or extracts from ~/.openclaw/openclaw.json
# Usage: source /opt/openclaw/scripts/env-source.sh

# List of supported API keys
SUPPORTED_KEYS=(
    "TAVILY_API_KEY"
    "EXA_API_KEY"
    "ALPHA_VANTAGE_API_KEY"
    "FINNHUB_API_KEY"
    "AIRTABLE_API_KEY"
    "CDP_API_KEY_ID"
    "CDP_API_KEY_SECRET"
    "CDP_WALLET_SECRET"
    "OPENAI_API_KEY"
    "JINA_API_KEY"
    "NEWSDATA_API_KEY"
    "NOTION_API_KEY"
    "E2B_API_KEY"
    "FRED_API_KEY"
    "BRAVE_API_KEY"
    "NEWSAPI_KEY"
    "POLYMARKET_API_KEY"
)

# First, try to source ~/.profile (most common for env vars)
if [ -f ~/.profile ]; then
    source ~/.profile 2>/dev/null || true
fi

# Also try ~/.bashrc as fallback
if [ -f ~/.bashrc ]; then
    source ~/.bashrc 2>/dev/null || true
fi

# Try to source .env file if it exists
if [ -f ~/.openclaw/.env ]; then
    set -a
    source ~/.openclaw/.env
    set +a
fi

# Second, try to extract keys from ~/.openclaw/openclaw.json using grep/cut (no jq dependency)
OPENCLAW_CONFIG="$HOME/.openclaw/openclaw.json"

if [ -f "$OPENCLAW_CONFIG" ]; then
    # Extract from env.vars section
    for key in "${SUPPORTED_KEYS[@]}"; do
        # Skip if already set in environment
        if [ -n "${!key}" ]; then
            continue
        fi
        
        # Try to extract from env.vars object in JSON
        # Pattern: "KEY": "value" or "KEY": "value", or "KEY": "value" }
        value=$(grep -oP "\"${key}\"\s*:\s*\"\K[^\"]*" "$OPENCLAW_CONFIG" 2>/dev/null | head -1)
        
        if [ -n "$value" ]; then
            export "$key=$value"
        fi
    done
    
    # Extract top-level CDP keys (not in env.vars)
    if [ -z "${CDP_API_KEY_ID:-}" ]; then
        value=$(grep -oP '"CDP_API_KEY_ID"\s*:\s*"\K[^"]*' "$OPENCLAW_CONFIG" 2>/dev/null | head -1)
        if [ -n "$value" ]; then
            export CDP_API_KEY_ID="$value"
        fi
    fi
    
    if [ -z "${CDP_API_KEY_SECRET:-}" ]; then
        value=$(grep -oP '"CDP_API_KEY_SECRET"\s*:\s*"\K[^"]*' "$OPENCLAW_CONFIG" 2>/dev/null | head -1)
        if [ -n "$value" ]; then
            export CDP_API_KEY_SECRET="$value"
        fi
    fi
    
    if [ -z "${CDP_WALLET_SECRET:-}" ]; then
        value=$(grep -oP '"CDP_WALLET_SECRET"\s*:\s*"\K[^"]*' "$OPENCLAW_CONFIG" 2>/dev/null | head -1)
        if [ -n "$value" ]; then
            export CDP_WALLET_SECRET="$value"
        fi
    fi
fi
