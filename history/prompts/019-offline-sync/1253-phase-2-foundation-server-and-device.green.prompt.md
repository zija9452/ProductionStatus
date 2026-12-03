---
id: 1253
title: Phase 2 foundation server and device
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.implement (T003-T024)
labels: ["offline", "sync", "idempotency", "transaction", "dexie", "runner"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/offline.ts
 - drizzle/0114_offline_op.sql
 - src/lib/domain/history-kind.ts
 - src/lib/domain/outbox.ts
 - src/lib/domain/sync-outcome.ts
 - src/lib/offline/schema.ts
 - src/lib/offline/apply.ts
 - src/lib/offline/db.ts
 - src/lib/offline/connectivity.ts
 - src/lib/offline/owner.ts
 - src/lib/offline/runner.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/runs.ts
 - src/lib/requests/stage-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/app/api/sync/route.ts
 - src/app/api/sync/state/route.ts
 - src/components/offline/OfflineSession.tsx
 - src/app/(staff)/app/layout.tsx
 - src/components/auth/LogoutButton.tsx
 - src/components/ui/alerts.ts
tests:
 - tests/unit/outbox.test.ts (13)
 - tests/unit/sync-outcome.test.ts (19)
 - tests/unit/offline-form-values.test.ts (3)
 - tests/unit/history-kind.test.ts (+2 cases)
 - tests/e2e/sync-api.spec.ts (written, pending run)
---

## Prompt

ok next

## Response snapshot

Built the Phase 2 foundation.
- **Ledger:** offline_op table + migration 0114 (applied, additive). History kinds offline_already_done / offline_not_applied.
- **Shared contract:** zod sync schema.
- **Pure rules (tests first):** outbox state machine, backoff with jitter, due/group rules, and syncOutcome conflict rules.
- **Inner-tx refactor:** completeStage → completeStageIn (packPartIn, shipGroupIn); reportShortfall / moveShortfall take {tx, offline}. openShortfallCount reads inside the group transaction. Online path unchanged (802 unit tests pass).
- **FR-025:** offline forms keep list values Admin removed.
- **Shared action bodies:** moved to a non-"use server" module (stage-actions.ts) used by the Server Actions and /api/sync.
- **Sync route:** applyBatch runs per-group transactions with refusal rollback, a not-applied history note, the ledger and stored results for repeats; after-commit effects never throw. /api/sync/state probe.
- **Device:** Dexie db, connectivity (probe + backoff), owner check/wipe, Web Locks runner, OfflineSession in the staff layout, sign-out warning + wipe.

## Outcome

- ✅ Impact: The server accepts offline groups exactly once; the device can queue and send (no UI yet).
- 🧪 Tests: unit 802 passed; e2e production/shortfalls (T016) and sync-api (T017) running next.
- 📁 Files: see list
- 🔁 Next prompts: Run T016/T017 e2e; then US1 (T025+) page cache, overlay, offline Complete UI.
- 🧠 Reflection: openShortfallCount outside the tx would have let Packing pass a same-group shortfall; caught by design review.

## Evaluation notes (flywheel)
