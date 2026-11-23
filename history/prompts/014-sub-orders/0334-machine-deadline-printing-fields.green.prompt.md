---
id: 0334
title: Machine, deadline, printing fields
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","machine","deadline","printing","panel","migration"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0057_order_machine.sql
 - drizzle/meta/_journal.json
 - src/lib/domain/order-flow.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ActionBox.tsx
 - src/components/work/QuickForward.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run tests/unit (431 passed; new machine/deadline tests)
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

machine ka option designer ko do jb wo de files , or editable rhe checker and admin k pas bhi , Machine he , Miamaki 2-head , Miamaki signle head , grando, abhi yhi rkho bd me or add kr den ge , or jb admin agy dega order to wohi date bhi pick kre jisse date a jaye gi , fabric customer already deta he , category me category aye , or kia ?

## Response snapshot

request.machine (migration 0057); MACHINES = Mimaki 2-Head, Mimaki Single Head, Grando. Designer's order Submit needs a
machine (dropdown next to "Send to", last one prefilled; server checks). Checker/Admin change it from the panel's
Machine dropdown (setOrderMachine, history row). Admin's first Assign of an order asks a Deadline date (required,
today or later; server deadlineOk) saved in neededBy. Order panel: Machine, Priority (Rush/Normal), Deadline date,
Quantity, Fabrics (+ Neon), Categories (Admin category of the article), Products, Style & Cut. Asked again about
trimming extra fields for Printing.
