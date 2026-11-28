---
id: 0986
title: Plan approval dates realistic data
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "test-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shipment-plan.ts
 - src/components/reports/ShipmentPlanPicker.tsx
 - src/lib/reports/shipment-plan-excel.ts
 - scripts/seed-dummy-plan.mts
 - tests/unit/shipment-plan.test.ts
tests:
 - tests/unit/shipment-plan.test.ts (13 pass)
 - tsc, eslint
---

## Prompt

18 Dec 2026    rush ka order me deadline 18 dec he ?? waki ?? OR-9211-1 DUMMY Plan Third Kit · Deadline 3 days    1 Dec 2026    —    Stitching    25    5.29 kg
    OR-9213-1 DUMMY Plan Home Kit · Deadline past aesa q hua ?? mtlb yr perfect data do  , or past deadline he , to approved kb hua tha , rush me rush or super rush likha aye ga or deadline thk he , deadline me deadline aye , lekin confirmation and approved date bhi to aye na , k ye jb approved hua tha mene kia btaya tha is k loye ??

## Response snapshot

Approved column now always says when: "Test print approved 15 Nov", "Confirmation approved 18 Nov", "Order 20 Nov", or "On confirmation" / "Test print waiting" (PDF/Excel: TP / Conf. / Order + date). Red "Rush" badge before the order code. Reseeded 120 DUMMY Plan orders with real-looking dates: rush deadlines 4–6 days (one with a confirmation), deadline orders each with an approval (TP 9 days ago, open confirmation, past deadline with confirmation 12 days ago).

## Outcome

- ✅ Impact: Approval date visible in every section; believable test data
- 🧪 Tests: 13 pass; tsc/eslint clean
- 📁 Files: 5
- 🔁 Next prompts: browser test
- 🧠 Reflection: test data should mirror real business rules (rush = near deadline)

## Evaluation notes (flywheel)

- Failure modes observed: seed had rush with far deadline; "—" hid approval date
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
