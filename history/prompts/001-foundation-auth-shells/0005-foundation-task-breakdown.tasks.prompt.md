---
id: 0005
title: Foundation task breakdown
stage: tasks
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 001-foundation-auth-shells
branch: 001-foundation-auth-shells
user: zijayaseen15
command: /sp.tasks
labels: [tasks, foundation]
links:
  spec: specs/001-foundation-auth-shells/spec.md
  ticket: null
  adr: history/adr/0001-identity-and-access-control.md
  pr: null
files:
  - specs/001-foundation-auth-shells/tasks.md
tests:
  - none
---

## Prompt

/sp.tasks (no arguments)

## Response snapshot

Generated 63 tasks: Setup T001–T007, Foundational T008–T028 (theme, test-first domain roles/nav/access/phone, schema, Better Auth with separation hooks, guards, proxy, primitives, fixtures), US1 T029–T038, US2 T039–T047, US3 T048–T054, US4 T055–T056, Polish/storage enablers T057–T063 including office-share spike and fidelity review. Dependencies, parallel examples and MVP strategy included.

## Outcome

- ✅ Impact: executable task list for /sp.implement
- 🧪 Tests: planned (Vitest domain, Playwright flows)
- 📁 Files: tasks.md
- 🔁 Next prompts: /sp.analyze, /sp.implement
- 🧠 Reflection: US2 decoupled from US4 via test fixtures

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): checklist format PASS (63/63)
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
