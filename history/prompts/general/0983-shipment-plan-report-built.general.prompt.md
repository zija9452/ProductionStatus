---
id: 0983
title: Shipment plan report built
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "weight", "test-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shipment-plan.ts
 - src/lib/reports/shipment-plan.ts
 - src/lib/reports/shipment-plan-excel.ts
 - src/lib/reports/shipment-plan-pdf.ts
 - src/app/api/reports/shipment-plan/route.ts
 - src/app/(staff)/app/reports/actions.ts
 - src/components/reports/ShipmentPlanPicker.tsx
 - src/components/reports/ReportGenerator.tsx
 - tests/unit/shipment-plan.test.ts
tests:
 - tests/unit/shipment-plan.test.ts (12 new; 742 total pass)
 - tsc, eslint
---

## Prompt

ok bna do , or report ka format kia rkho ge ?? jese pending order ki report he wese hi

(mid-turn) hn or data bhi dal dena order ka isi k according so that i could test

## Response snapshot

Built Reports → Generate report → "Shipment plan". Step 2: four sections (Rush; Deadline ≤ 9 days or past, "On confirmation" badge; 1 week after approval: TP approved date, else confirmation answered date, else order date, not while TP waiting or confirmation open; Remaining with search). Each: customer pills (multi), choosing ticks their orders ("Add to SP"), untick allowed; each order in one section only. Step 3: per-customer orders/qty/weight + total. PDF/Excel in the Pending order list format plus Plan, Approved and Weight (kg) columns; customer band shows qty + weight; "≈" for partly shipped (average × left), "No weight" when a size lacks a weight. Link carries order codes. Test data on DUMMY orders only: 6 rush, 8 deadline (2 open confirmations), TP/confirmation approvals, one partial shipment SH-TEST-1 (5 pcs of OR-9016-1); backup of old values in scratchpad.

## Outcome

- ✅ Impact: Shipment plan report ready to test
- 🧪 Tests: 742 pass; tsc/eslint clean
- 📁 Files: 9
- 🔁 Next prompts: browser test; Super Rush later; per-size shipping later
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
