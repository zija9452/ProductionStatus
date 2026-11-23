---
id: 0488
title: Packed list columns like the old app
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing", "ui", "table"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

C:\Users\Administrator\Pictures\p1.PNG ,C:\Users\Administrator\Pictures\p2.PNG , ye hen cols me packed orders me ??

## Response snapshot

No, Packed used the general stage columns (Finishing date, Pieces, Type, In, Status…). Added PACKED_COLUMNS like the old app: Order #, Customer, Deadline, Priority, Order name, Balance qty (pieces not shipped), Shortfall qty (open shortfall pieces, red), Categories, Products, Style & Cut, Fabrics. Used for Packed's queue/Completed and Admin's Production → Packed. Grouping rows under a customer heading not done (offered).

## Outcome

- ✅ Impact: Packed list matches the old app's columns
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/work/WorkList.tsx
- 🔁 Next prompts: customer grouping if wanted
- 🧠 Reflection: none

## Follow-up prompt

ya to value ko center rkho ya phr left , tm right q krrh ho ?

## Follow-up response

Number cells were right-aligned under left-aligned headings. All list tables (DataTable columns in WorkList, ShortfallList, CustomersAdmin, PriceAdmin) now keep numbers left, under their heading (tabular figures kept).
