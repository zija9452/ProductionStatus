---
id: 0353
title: Admin back on test print photos
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","admin","camera","back"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run tests/unit (432 passed)
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

ye na aye camera me (Mockups section)
test print dena admin ko , send k sath back button nhi he kia > admin k pas? qk admin ko samjh na aya test print ya pics to ? agr [pics nhi ayi to [ic k pas jaye is kl ilawa designer and incharge

## Response snapshot

Mockups section hidden for Camera. Admin on test print photos: actions tp_send + back; "↩ Back" next to "Send test print
to customer" opens a pop-up: Camera (retake, stays ready), Designer (new file, test print needed), Filing Incharge
(ready; Incharge gets "↩ Not right" to the designer), with a required note. The round's tp photos are deleted on
Admin's back so new ones don't mix. backTo in ActionInput/applyOrderAction/planOrderMove.
