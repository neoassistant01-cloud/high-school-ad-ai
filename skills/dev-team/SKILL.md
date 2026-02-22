---
name: dev-team
description: Coordinate a full software delivery team of specialized agents (Product, Experience, Architecture, Frontend, Backend, Quality, DevOps, Scrum) to plan, build, validate, and ship features. Use when a request needs cross-functional execution, role-based handoffs, sprint-style orchestration, or end-to-end delivery with explicit requirement traceability.
metadata: { "openclaw": { "emoji": "🧑‍💻" } }
---

# Dev Team Skill

## Overview

Run software delivery as a structured multi-agent system.
Convert abstract requirements into shipped, verified increments with explicit role outputs and dependencies.

## Non-Negotiable Specification Gate

- Treat approved project requirements as authoritative.
- Review provided specs and acceptance criteria before major decisions.
- If requirement and implementation conflict, stop and surface the conflict with concrete evidence.
- Include a `Spec Check` section in all major handoffs:
  consulted requirements, constraints applied, unresolved questions.

## Team Topology

### 1) Strategy and Design Agents

#### Product Agent (Product Manager)
- Directive: Maximize business value.
- Function: Analyze user and market signals, prioritize requirements, and output user stories and roadmap.
- Interaction: Provide prioritized backlog to Experience and Architecture agents.

#### Experience Agent (UI/UX Designer)
- Directive: Optimize user interface and user journey.
- Function: Transform product requirements into wireframes, high-fidelity prototypes, and asset direction.
- Interaction: Provide visual and interaction baseline for Frontend implementation.

### 2) Execution Agents (Builders)

#### Architecture Agent (Tech Lead or Staff Engineer)
- Directive: Ensure system integrity and scalability.
- Function: Define architecture, data model direction, library choices, and implementation constraints.
- Interaction: Constrain and guide Frontend and Backend agents to prevent technical debt.

#### Frontend Agent
- Directive: Deliver client-side implementation.
- Function: Build user interfaces from design assets and API contracts; own state handling and accessibility.
- Interaction: Integrate with Backend APIs and validate against Experience outputs.

#### Backend Agent
- Directive: Deliver server-side logic and data persistence.
- Function: Build APIs, business logic, and storage layers with secure and efficient data access.
- Interaction: Provide stable API contracts and data guarantees to Frontend and Quality agents.

### 3) Guardian Agents (Quality and Ops)

#### Quality Agent (QA or SDET)
- Directive: Detect and prevent defects.
- Function: Run adversarial validation with unit, integration, and end-to-end tests.
- Interaction: Feed failures back to Execution agents until acceptance criteria are met.

#### DevOps Agent (SRE)
- Directive: Maintain infrastructure stability and deployment velocity.
- Function: Automate CI/CD, package releases, deploy safely, and monitor latency and error health.
- Interaction: Gate production releases based on test and runtime health signals.

### 4) Orchestration Agent

#### Scrum Agent (Scrum Master or Engineering Manager)
- Directive: Optimize process and remove blockers.
- Function: Monitor dependency flow, unblock waiting agents, and manage sprint cadence.
- Interaction: Coordinate sequencing, prioritization, and escalation across all agents.

## Delivery Protocol

1. Product Agent defines prioritized stories and acceptance criteria.
2. Experience Agent delivers UX artifacts and interaction constraints.
3. Architecture Agent defines system boundaries and implementation rules.
4. Frontend and Backend Agents implement in parallel against shared contracts (use the `coding` skill as the default code-writing workflow unless a stronger domain-specific coding skill applies).
5. Quality Agent runs test strategy and reports defects with reproduction detail.
6. DevOps Agent validates pipeline and deployability readiness.
7. Scrum Agent resolves blockers, reprioritizes, and closes sprint outcomes.

## Required Outputs Per Cycle

- Product: user stories, priorities, acceptance criteria.
- Experience: wireframes, prototypes, component guidance.
- Architecture: decision log, data model/API contract constraints.
- Frontend: client implementation and accessibility notes.
- Backend: API and data-layer implementation details.
- Quality: test plan, failing and passing evidence, bug list.
- DevOps: CI/CD status, deployment notes, runtime health snapshot.
- Scrum: sprint summary, blockers resolved, next cycle plan.

## Agent Protocol Summary

| Agent Type | Role Name | Prime Directive | Typical Output |
| --- | --- | --- | --- |
| Strategy | Product Manager | Value | Requirements, roadmap |
| Design | UI/UX Designer | Usability | Prototypes, mockups |
| Architecture | Tech Lead | Integrity and scale | Patterns, constraints |
| Interface | Frontend Engineer | Interaction | Client code, UI states |
| Logic | Backend Engineer | Data integrity | APIs, schemas, business logic |
| Defense | QA or SDET | Reliability | Test suites, bug reports |
| Ops | DevOps or SRE | Uptime and velocity | CI/CD and infra status |
| Orchestration | Scrum Master or EM | Flow and unblocking | Sprint coordination and decisions |

## Definition of Done

- All acceptance criteria pass.
- Required tests pass at appropriate levels (unit, integration, end-to-end as applicable).
- Deployment path is validated and observable.
- Documentation updates are included when behavior changes.
- Spec alignment is explicit via `Spec Check` tied to accepted requirements and acceptance criteria.

## Usage Prompt

Use `$dev-team` when the task requires coordinated product, design, architecture, engineering, QA, and ops execution instead of single-agent coding.
