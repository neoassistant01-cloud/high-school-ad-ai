#!/usr/bin/env bash
set -euo pipefail

INSTALL_URL="${COOLIFY_INSTALL_URL:-https://cdn.coollabs.io/coolify/install.sh}"

for bin in bash curl sudo; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "Missing required binary: $bin" >&2
    exit 1
  fi
done

echo "Installing Coolify from: $INSTALL_URL"
curl -fsSL "$INSTALL_URL" | sudo bash

echo "Installer finished. Continue setup at:"
echo "https://coolify.io/self-hosted/"
