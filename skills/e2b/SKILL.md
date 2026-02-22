---
name: e2b
description: "E2B sandboxed coding environment for building and running code in isolated sandboxes. Use for building SaaS projects, running code safely, testing ideas, and creating development environments. Requires E2B_API_KEY."
metadata: {"openclaw":{"emoji":"🛸","requires":{"env":["E2B_API_KEY"]},"primaryEnv":"E2B_API_KEY"}}
---

# E2B Skill

## Overview

E2B provides secure, sandboxed development environments for building and running code. Perfect for autonomous SaaS building, testing, and development.

## Setup

Set your API key in the environment before using this skill:

```bash
export E2B_API_KEY="e2b_your_key_here"
```

Verify:

```bash
test -n "${E2B_API_KEY:-}" && echo "E2B_API_KEY set" || echo "E2B_API_KEY missing"
```

## Available Tools

### CLI: `e2b` command

```bash
# Login
e2b login

# List templates
e2b template list

# Create sandbox from template
e2b sandbox create -t <template>

# Run command in sandbox
e2b sandbox run <sandbox-id> "<command>"

# Upload file
e2b sandbox upload <sandbox-id> /path/to/file <destination>

# Download file
e2b sandbox download <sandbox-id> <file> <local-path>

# List running sandboxes
e2b sandbox list

# Stop sandbox
e2b sandbox stop <sandbox-id>
```

### Templates

Common templates:
- `base` — Minimal Ubuntu
- `node` — Node.js environment
- `python3` — Python environment
- `webdev` — Web development environment

## Usage Patterns

### Quick Code Execution
```bash
e2b exec "echo 'hello'"
```

### Create Project Environment
```bash
e2b sandbox create -t node --name "saas-build"
```

### Upload and Run
```bash
# Upload project files
e2b sandbox upload <sandbox-id> ./project /home/user/project

# Install dependencies
e2b sandbox run <sandbox-id> "cd /home/user/project && npm install"

# Run the app
e2b sandbox run <sandbox-id> "cd /home/user/project && npm run dev"
```

### Get Results
```bash
# Get sandbox logs
e2b sandbox logs <sandbox-id>

# Download results
e2b sandbox download <sandbox-id> /home/user/project/output ./local-output
```

## API Reference

### Environment Variables
- `E2B_API_KEY` — Your API key

### Common Use Cases
- **SaaS Building**: Create isolated dev environment, build MVP, test, export
- **Code Testing**: Run untrusted code safely
- **Development**: Spin up fresh environments on-demand
- **Automation**: Use in CI/CD pipelines

## Tips

1. **Always stop sandboxes when done** — They cost credits while running
2. **Use templates** — Faster than starting from base
3. **Upload files first** — Then run commands
4. **Check logs** — Before stopping to see results

## Skill Commands

- `e2b sandbox create -t <template>` — Create new sandbox
- `e2b sandbox list` — List running sandboxes
- `e2b sandbox run <id> "<command>"` — Execute command
- `e2b sandbox stop <id>` — Stop sandbox
