---
id: 1210
title: Offline sync complete plan
stage: plan
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "indexeddb", "sync", "pwa", "appsheet", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - OFFLINE_SYNC_PLAN.md
tests:
 - none (plan only)
---

## Prompt

but mjhe krna he , complete and workable plan btao ??

(mid-turn follow-up) just like appsheet krti he na google ki , wese hi

## Response snapshot

Wrote OFFLINE_SYNC_PLAN.md after reading completeOrderStage (work-actions.ts:471), completeStage (workflow.ts:1076), ActionBox.tsx:323, manifest.ts. Phase 1: stage tablets (Printing..Packed), Complete stage offline. Parts: hand-written public/sw.js, idb-keyval (already installed) for snapshot + outbox, fixed route POST /api/offline/sync (not Server Action, IDs change per deploy), GET /api/offline/snapshot. New table offline_op (uuid from tablet) inserted in same tx as the stage move → idempotent; expectAt rejects stale actions. AppSheet mapping added: data on device, outbox, Sync button with pending count, auto-sync; difference: server rejects stale Completes instead of last-write-wins. 12 ordered tasks, acceptance checks, risks.

## Outcome

- Impact: complete implementation plan ready.
- Tests: none.
- Files: OFFLINE_SYNC_PLAN.md created.
- Next prompts: approve plan, then /sp.specify or start task 1.
- Reflection: completeStage's `where at = old` guard already helps; op-id table separates own retries from real conflicts.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
