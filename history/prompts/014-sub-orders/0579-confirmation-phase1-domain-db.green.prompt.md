---
id: 0579
title: Confirmation phase 1 domain and DB
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "schema", "domain", "tests"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/016-order-confirmation/tasks.md
 - src/lib/db/schema/confirmation.ts
 - src/lib/db/schema/shortfall.ts
 - src/lib/db/schema/request.ts
 - src/lib/db/schema/index.ts
 - drizzle/0094_order_confirmation.sql
 - src/lib/domain/history-kind.ts
 - src/lib/domain/confirmation.ts
 - tests/unit/confirmation.test.ts
tests:
 - npx vitest run (40 files, 632 tests pass; confirmation 32)
 - npx tsc --noEmit (pass)
 - drizzle-kit migrate (0094 applied to dev)
---

## Prompt

hn

each and every step pr tst krna k thk chl rha he?

## Response snapshot

Wrote tasks.md and did Phase 1:
- New `confirmation` table with enums and a partial unique index (one open whole confirmation per part).
- `shortfall.kind` and `request_message.confirmation_id`.
- Migration 0094 (additive only), applied to dev.
- History kinds confirmation_* and their text mapping.
- Pure rules in lib/domain/confirmation.ts (canRaise, firstHolder, confirmationActions, nextStep, validatePieces, cfCodeFor, cfAction), written test-first: the test failed, then passed.

## Outcome

- ✅ Impact: phase 1 done
- 🧪 Tests: all unit tests pass, typecheck pass
- 📁 Files: listed above
- 🔁 Next prompts: owner ok → phase 2 (whole scope end to end)
- 🧠 Reflection: none
