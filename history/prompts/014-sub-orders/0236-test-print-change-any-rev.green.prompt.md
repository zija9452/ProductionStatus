---
id: 0236
title: Test print change on any Rev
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
 - src/components/requests/TestPrintCard.tsx
 - src/components/requests/OrderDetails.tsx
 - src/components/work/TestPrintPhotos.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (318 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

rev 2 me nhi aye ga request a change ?? ya ye option kese the mockup me ?

(mid-turn) C:\Users\Administrator\Pictures\Capture.PNG , kahn yhi dikh rha he ??
(mid-turn) or preview open ho to test print se pehle ayen

## Response snapshot

- Mockup checked: after approval, every Rev has "Request a change · Rev n", and a non-approved Rev also has "Request approval · Rev n" (ChangeRequestBox). J&S decides.
- The test print now reuses ChangeRequestBox on every sent Rev after approval.
  - The history action carries the Rev and kind ("Test print change requested · Rev 2 · approve").
  - The customer's chat message says "After approval · Test print · Rev n · change request / request to approve this Rev".
- Admin's "⚠ Change request" pop-up names what is asked:
  - Approve Rev n instead → accept sends the part to the Filing Incharge, approved, with "Make all sizes from file Rev x.y".
  - Changes → accept starts a new test print.
- The screenshot showed the old build (button only on the approved Rev), which is now replaced.
- On the order card, the opened sheet preview now comes above the test print block.

## Outcome

- ✅ Impact: after-approval requests on test prints match mockups.
- 🧪 Tests: 318 pass (kind parsing added).
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: the "Request approval" route skips a new sample and goes straight to all sizes from that Rev.
