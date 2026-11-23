---
id: 0200
title: Order assign and test print choice
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["orders","assign","test-print","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/domain/channels.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/QuickForward.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (308 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

order k side bar me ye nhi likha k mockup k kon se article se ref he is ka , wo bhi likho , or ye order jis trha mockup dete hen incharge ko , wese hi deni hen incharge or baki designers jese dikhty hen , by default incharge rhe ga , is me ek or term he k jese ye new mockup bna tha or first time order aya he , mtlb k ye addon nhi he to is me test print ki pic jati hen to is me incharge ko dety hue ye bhi btana he k test ya order , kia term rkh skty hen is ki , or whole project explore kr lo pehle

(follow-up, mid-turn) acha aesa ho k jitne bhi orders hen new , wo sb test print lazmi jata he , or ek nhi , jis trha mockup approval waghera hota he wese hi flow he , to ek test print ka alg hm bna den ?? lekin test print ho jaye approved to phr bnta he order , is k liye kia krna chahiye he ? , sirf plan ?

## Response snapshot

- The panel's "From mockup" now lists each article ("MR-1001 · Article 3 · Short"), plus a "Print" row: Full order / Test print first.
- Admin's "→ Assign" pop-up now works for orders. "To" is the Filing Incharge by default, or any Filing Designer. A direct assignment opens an Admin ↔ designer chat.
- On a new design's first order the pop-up offers a "Print" choice: "Test print first" (default) or "Full order". Add-ons are always a full order.
- Follow-up answered with a plan only (no code): a mandatory test print for every new order, kept on the same order as a stage instead of a separate request.

## Outcome

- ✅ Impact: Admin hands orders over like mockups; the Incharge and designers can see whether the order is a test or a full order.
- 🧪 Tests: 308 unit tests pass; new test covers Admin assigning straight to a designer.
- 📁 Files: listed above.
- 🔁 Next prompts: owner decides the mandatory test print plan.
- 🧠 Reflection: the existing spec-012 test print state machine already models "test → approve → full order".
