---
id: 0984
title: Shipment plan customer dropdown
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/reports/ShipmentPlanPicker.tsx
tests:
 - tsc, eslint
---

## Prompt

filter or seaarch customer ka is trha se na aye , qk 10+ customers hon ge

## Response snapshot

Replaced the customer buttons in each Shipment plan section with the Pending report's search dropdown ("Name · N orders"), chosen customers as chips with ✕, "Add all (N)" and "Clear all". Choosing ticks that customer's orders in the section; removing unticks. Remaining keeps an order search box.

## Outcome

- ✅ Impact: Scales to many customers
- 🧪 Tests: tsc, eslint clean
- 📁 Files: 1
- 🔁 Next prompts: browser test
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: pills don't scale past a few customers
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
