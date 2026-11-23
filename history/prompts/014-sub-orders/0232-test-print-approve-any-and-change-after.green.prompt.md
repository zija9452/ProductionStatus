---
id: 0232
title: Test print approve any and change after
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","customer","admin","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/domain/notifications.ts
 - src/lib/requests/workflow.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/requests/TestPrintCard.tsx
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (318 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

b

(answer to: changes after approval allowed (a) until production, or (b) always and Admin decides)

## Response snapshot

- Approve any sent TP Rev (like a mockup's earlier Rev):
  - "✓ Approve Rev n" inside each Earlier revision, with a confirm.
  - `approveTestPrintRev` sends the part to the Filing Incharge, approved, any pending file cleared.
  - History "Test print approved · Rev n" with the note "Make all sizes from file Rev x.y"; system message to the customer; Incharge bell.
  - `testPrintRounds` marks that Rev approved.
- Change after approval, always allowed (owner chose b):
  - The approved block has "Request a change". `requestTestPrintChange` writes "Test print change requested" plus the customer's chat message and rings Admin.
  - The card shows "Change requested · waiting for J&S".
  - Admin gets "⚠ Change request" at the top. The pop-up shows the customer's words and a reply box.
    - ✓ Accept: the part comes back to Admin with testPrint needed, packed state cleared, and a "Customer requested changes" row so the next sample is a new Rev.
    - Decline: the approval stays.
  - The customer is told either way.

## Outcome

- ✅ Impact: test print approvals behave like mockup approvals.
- 🧪 Tests: 318 pass (3 new).
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; commit; e2e update.
- 🧠 Reflection: accepting after production has started pulls the part back to Admin; that was the owner's choice.
