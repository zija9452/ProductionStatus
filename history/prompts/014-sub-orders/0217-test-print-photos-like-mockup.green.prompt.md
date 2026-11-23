---
id: 0217
title: Test print photos like mockup
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","customer","migration","best-practice"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0051_tp_photo_scope.sql
 - src/lib/db/schema/request.ts
 - src/lib/domain/order-flow.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/TestPrintCard.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/components/requests/Conversation.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (315 passed)
 - npx tsc --noEmit, eslint (clean)
 - npm run db:migrate (0051 applied)
---

## Prompt

hn

(mid-turn) mere project me best practice use ho rhi he ??

## Response snapshot

- New file scope `tp_photo` (migration 0051).
- The Incharge's "📷 Send photos to Admin" uploads the photos with "Make main". It runs the `tp_photos` move, which stores the photos as the TP Rev's pictures (rev = customer changes + 1, main flagged).
- Admin gets "✈ Send test print to customer" at the top (`tp_send`). The staff "Test prints" record shows each TP Rev's photos.
- The customer gets a TestPrintCard, like a mockup article:
  - 70/30 layout, main photo big with zoom, thumbnails
  - "TP Rev n" and a status pill
  - ✓ Approve / Request changes; older TP Revs as tabs
- The chat no longer has the test print buttons.
- The server hides a TP Rev's photos from the customer until Admin has sent that TP Rev.
- Best-practice question answered: strengths and gaps (e2e not run, big files, string-matched history actions, uncommitted work).

## Outcome

- ✅ Impact: the test print reaches the customer the same way a mockup does.
- 🧪 Tests: 315 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: run and fix the e2e tests; commit 014; browser check.
- 🧠 Reflection: the photos piggyback on the existing tp_photos / tp_send moves, so bells and history are unchanged.
