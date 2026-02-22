---
name: coolify-self-hosted
description: Install or repair self-hosted Coolify on Linux with the official installer command and verify services after setup. Use when asked to bootstrap a new Coolify host, rerun installer-based setup, or troubleshoot failed first-run installation.
metadata:
  { "openclaw": { "emoji": "🧊", "os": ["linux"], "requires": { "bins": ["bash", "curl", "sudo"] } } }
---

# Coolify Self Hosted

## Overview

Install Coolify from the official installer and run post-install verification checks.
Use this skill for initial setup and installer-based recovery on Linux hosts.

## Workflow

1. Confirm the target host and request explicit approval before running a remote script with `sudo`.
2. Run the official installer:

```bash
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash
```

3. Run quick verification:

```bash
docker ps --format '{{.Names}}\t{{.Status}}'
docker ps --format '{{.Names}}' | rg -i coolify || true
```

4. Hand off the official post-install page for first login and ongoing setup:

```text
https://coolify.io/self-hosted/
```

## Script

Run the bundled helper script when the user asks to execute installation directly:

```bash
bash skills/coolify-self-hosted/scripts/install-coolify.sh
```

The script runs the same official installer command and prints the docs link after completion.

## Troubleshooting

- Check prerequisites:

```bash
command -v curl
command -v sudo
command -v docker
```

- If installer fails midway, rerun the same install command after fixing the reported error.
- If containers are missing, inspect Docker:

```bash
docker ps -a
docker logs $(docker ps -aq | head -n 1) 2>/dev/null || true
```

## Source

- Installer command:
  `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash`
- Official self-hosted guide:
  `https://coolify.io/self-hosted/`
