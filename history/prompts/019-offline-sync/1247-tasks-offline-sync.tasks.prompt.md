---
id: 1247
title: Tasks offline sync
stage: tasks
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.tasks
labels: ["offline", "tasks"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/tasks.md
tests:
 - none
---

## Prompt

ok statrt kr do

(/sp.tasks 019-offline-sync (work stays on main; use SPECIFY_FEATURE=019-offline-sync for scripts))

## Response snapshot

Wrote tasks.md with 54 tasks:
- Setup: 2, including a Serwist spike first.
- Foundational: 22 (ledger, zod, pure outbox/syncOutcome/group rules with tests first, inner-tx split of completeStage/reportShortfall/moveShortfall with the online path unchanged, /api/sync route with tests, Dexie, connectivity, owner check, runner, provider).
- US1 (MVP, production offline): 12.
- US2: 4. US3: 4. US4: 3. US5: 2. Polish: 5.
Tests are included per constitution VII. Also listed dependencies, parallel examples, MVP strategy, and later phases as a note.

## Outcome

- ✅ Impact: Ready for /sp.analyze then /sp.implement.
- 🧪 Tests: planned (unit + e2e)
- 📁 Files: tasks.md
- 🔁 Next prompts: /sp.analyze; then /sp.implement starting with T001 spike.
- 🧠 Reflection: The inner-tx split (T012–T015) is the riskiest server change; T016 guards online behaviour.

## Evaluation notes (flywheel)
