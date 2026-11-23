---
id: 0309
title: Order deadline Rush or Normal
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","deadline","migration","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0054_order_rush.sql
 - src/lib/db/schema/request.ts
 - src/lib/domain/order.ts
 - src/lib/requests/schemas.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/requests/OrderWizard.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/OrderGroup.tsx
 - src/lib/requests/queries.ts
 - src/lib/requests/excel.ts
 - tests/unit/order.test.ts
tests:
 - npx vitest run → 431 pass; tsc; eslint
 - db:migrate applied 0054 on dev DB (6 orders, rush false)
---

## Prompt

deadline me order ki rush ya normal rkho , date picker na do
(mid-turn) dekho date nhi chahiye he , pehle ui dikhao k kesi honi chahiye he is ki
(answer) Do buttons (Recommended); List + detail (Recommended)
(mid-turn) C:\Users\Administrator\Pictures\Capture.PNG , ui compatible nhi lg rhi he

## Response snapshot

Reverted the half-applied schema edit, showed 3 UI mockups + 3 staff-view options; owner picked two buttons (Normal default) and Rush mark in list + detail. Built: request.rush boolean (migration 0054, applied to dev), draft/zod/action use rush (neededBy kept for old orders), deadline/past-deadline rules and todayIso removed, wizard segmented control styled like the Notes input (one box split in two, no radio dots, focus ring), review shows Normal/🔥 Rush, staff list code cell shows "🔥 Rush", detail Deadline shows Rush/Normal (old date if set), customer order page and J&S Excel "Order info" too.

## Outcome

- ✅ Impact: no date picker; Rush visible to staff in the list
- 🧪 Tests: 431/431
- 📁 Files: 11
- 🔁 Next prompts: Rush orders sorted on top (offered)
- 🧠 Reflection: showing mockups before building saved a rebuild; the first build still needed a style match
