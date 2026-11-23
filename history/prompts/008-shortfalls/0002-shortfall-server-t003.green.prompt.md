---
id: 0002
title: Shortfall server T003
stage: green
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 008-shortfalls
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["shortfalls", "server", "merge"]
links:
  spec: specs/008-shortfalls/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/workflow.ts
 - src/lib/domain/shortfall.ts
 - src/lib/db/schema/shortfall.ts
 - drizzle/0011_nice_living_lightning.sql
 - tests/unit/shortfall.test.ts
 - specs/008-shortfalls/tasks.md
tests:
 - tests/unit/shortfall.test.ts (24 passing; full vitest 175 passing)
---

## Prompt

ok

## Response snapshot

Built T003: sfActionsFor / sfNextLabel / mistakeRole rules with tests; `fixed` column (migration 0011); server module
`src/lib/requests/shortfalls.ts` with reportShortfall (order or child on a shortfall, re-report blocking, one
transaction, both histories), moveShortfall (assign / fix / back / approve / next / cancel with note, optimistic
guard), mergeArrivals (child into open parent first, else order) and openShortfallCount; completeStage now merges
shortfalls waiting at the new stage and blocks dispatch while any is open.

## Outcome

- ✅ Impact: T003 done (not yet run end to end; dev DB has no order at a production stage — covered by e2e T007)
- 🧪 Tests: vitest 175/175, tsc and eslint clean
- 📁 Files: see list
- 🔁 Next prompts: T004 report form in the stage action box
- 🧠 Reflection: merge runs newest first so children fold into parents before parents merge into the order

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
