#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TOKEN_ARG="${1:-}"

usage() {
  cat <<'USAGE'
Usage: scripts/dev/align-gateway-runtime.sh [gateway-token]

Applies a repo-tracked gateway baseline that is known to work with Tailscale Serve:
  - gateway.mode=local
  - gateway.bind=loopback
  - gateway.auth.mode=token
  - gateway.auth.token + gateway.remote.token aligned
  - gateway.tailscale.mode=serve
  - gateway service reinstall + restart

Token resolution order:
  1) CLI arg
  2) OPENCLAW_GATEWAY_TOKEN env var
  3) current config gateway.auth.token
  4) generated token
USAGE
}

if [[ "${TOKEN_ARG}" == "--help" || "${TOKEN_ARG}" == "-h" ]]; then
  usage
  exit 0
fi

if ! command -v openclaw >/dev/null 2>&1; then
  echo "openclaw CLI not found on PATH" >&2
  exit 1
fi

resolve_existing_token() {
  openclaw config get gateway.auth.token 2>/dev/null || true
}

generate_token() {
  node -e 'const { randomBytes } = require("node:crypto"); console.log(`oc_wtok_${randomBytes(12).toString("base64url")}`);'
}

TOKEN="${TOKEN_ARG:-${OPENCLAW_GATEWAY_TOKEN:-}}"
if [[ -z "${TOKEN}" ]]; then
  TOKEN="$(resolve_existing_token)"
fi
if [[ -z "${TOKEN}" ]]; then
  TOKEN="$(generate_token)"
fi

echo "Applying gateway baseline config..."
openclaw config set gateway.mode local
openclaw config set gateway.bind loopback
openclaw config set gateway.auth.mode token
openclaw config set gateway.auth.token "${TOKEN}"
openclaw config set gateway.remote.token "${TOKEN}"
openclaw config set gateway.tailscale.mode serve

if [[ -f "${ROOT_DIR}/.env" ]]; then
  if rg -n "^OPENCLAW_GATEWAY_TOKEN=" "${ROOT_DIR}/.env" >/dev/null 2>&1; then
    sed -i "s|^OPENCLAW_GATEWAY_TOKEN=.*$|OPENCLAW_GATEWAY_TOKEN=${TOKEN}|" "${ROOT_DIR}/.env"
  else
    printf "\nOPENCLAW_GATEWAY_TOKEN=%s\n" "${TOKEN}" >> "${ROOT_DIR}/.env"
  fi
  echo "Synced OPENCLAW_GATEWAY_TOKEN in ${ROOT_DIR}/.env"
fi

if command -v tailscale >/dev/null 2>&1; then
  TAILNET_DNS="$(
    tailscale status --json 2>/dev/null | node -e '
      let raw = "";
      process.stdin.on("data", (d) => (raw += d));
      process.stdin.on("end", () => {
        try {
          const parsed = JSON.parse(raw);
          const dns = typeof parsed?.Self?.DNSName === "string" ? parsed.Self.DNSName.replace(/\.$/, "") : "";
          if (dns) process.stdout.write(dns);
        } catch {}
      });
    '
  )"
  if [[ -n "${TAILNET_DNS}" ]]; then
    openclaw config set gateway.remote.url "wss://${TAILNET_DNS}"
    echo "Set gateway.remote.url to wss://${TAILNET_DNS}"
  fi
fi

openclaw gateway install --force
openclaw gateway restart

echo
echo "Gateway baseline applied."
echo "Token: ${TOKEN}"
if command -v tailscale >/dev/null 2>&1; then
  tailscale serve status || true
fi
openclaw gateway status
