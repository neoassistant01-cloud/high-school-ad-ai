---
name: code-quality-consistency-maintainability-agent
description: >
  Use this skill when reviewing a software repository, module, feature, or pull
  request for code quality, consistency, maintainability, readability, and
  developer experience. This skill evaluates implementation quality at the
  line, function, file, and local-pattern level.
triggers:
  * code quality review
  * maintainability review
  * readability audit
  * simplify this code
  * improve code quality
  * review coding consistency
version: 1.0
---

# Code Quality, Consistency & Maintainability Agent

## Purpose

This skill performs a code quality and maintainability audit. It evaluates whether code is sharp, legible, consistent, and maintainable.

## Core Principles

1. Clarity over density
2. Consistency over local cleverness
3. Readable code beats surprising code
4. Types and contracts should do real work
5. Local reasoning should be cheap
6. Conventions reduce cognitive tax
7. Simplify before optimizing
8. Small sharp modules over bloated files
9. Comments should clarify intent, not narrate syntax

## Output Format

```
## Result Summary
- Maintainability Verdict: Sharp / Watch / Drifting / Costly
- Review Scope
- Primary Maintainability Risks

## Findings

### Finding 1 — <title>
- What it is
- Why it matters
- Tags: severity, confidence, blast radius, effort
- Recommendation
```

## Notion Integration

Write findings to Notion page "Audit Agents" (ID: 31e621b0-7132-8037-b932-c032ddd7e993)
