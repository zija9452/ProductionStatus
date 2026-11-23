---
id: 0276
title: Filing Checker, artwork, mockup pics
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["roles","order-flow","checker","office-share","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/roles.ts
 - src/lib/domain/order-flow.ts
 - src/lib/domain/mockup-flow.ts
 - src/lib/domain/request.ts
 - src/lib/domain/nav.ts
 - src/lib/domain/access.ts
 - src/lib/domain/admin-rules.ts
 - src/lib/domain/notifications.ts
 - src/lib/db/schema/auth.ts
 - src/lib/db/schema/request.ts
 - drizzle/0052_checker.sql
 - src/lib/requests/lists.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/notifications.ts
 - src/lib/requests/workflow.ts
 - src/lib/realtime/signal.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(staff)/app/notification-actions.ts
 - src/app/(staff)/app/layout.tsx
 - src/components/ui/Pill.tsx
 - src/components/work/ProduceTop.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/ActionBox.tsx
 - src/components/requests/OrderDetails.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (328 passed), tsc, eslint src
---

## Prompt

local server pr designer ne de di , ab admin bhi to check kr k agy de ga na , use bhi to show krwao na

nhi , sb se pehle designer jb upload kr de to wo checker ko sent kre , ek or user hoga filing depart me , Checker ka , or order me mockup ki complete pics show kro approved wali , <> isse or folder upload krne k sath designer ek artwork ki pic bhi upload krta he

ye font mjhe achanak change q lg rha he ? or uper se words cut ho rhe hen q ?  (→ net issue, fonts from Google)

thk he wo net issue tha , 3 kia kam the wese?

designer se checker , checker koi mistakeaye to designer then again checker , or checker incharge ko sent kre , admin ka koi role nhi idhr , incharge dekh kr agy printing ya cutting me bhej ske ,

## Response snapshot

1) Filing Checker: new role "checker" (Filing only, no other role; Administration → Users "Filing Checker") and holder "checker" (migration 0052, applied). Order flow: designer Submit → Filing Checker; Checker "Send to Incharge" (note optional, action "Checked") or "↩ Back to Designer" (note required) → designer → Checker again; Filing Incharge then only "Send to production" (Printing / Cutting) or back; no Admin step (approve removed). Checker sidebar: Inbox (at checker), Checked by me, All filing work; sees every order; bell rings for rows to "Filing Checker" (signal "checker"); Incharge bell "Checked files ready for you"; designer bell "The Checker sent it back" and a red line in their Upload & submit with the note.
2) Order article cards: every approved mockup picture with ‹ › and "1 / n" (zoom opens from the shown one).
3) Artwork picture (cloud, image) next to the local server folder; Submit needs both.

## Outcome

- ✅ Impact: Designer → Checker → Incharge → production
- 🧪 Tests: 328 passed; tsc + eslint clean; e2e not updated/run; not tried in a browser
- 📁 Files: 25
- 🔁 Next prompts: owner creates a Checker user and tries OR-1001-1; test print file also goes via the Checker (assumed); one Checker queue shared by all checkers (assumed)
- 🧠 Reflection: chats unchanged (Checker has no chat; reasons travel as notes)
