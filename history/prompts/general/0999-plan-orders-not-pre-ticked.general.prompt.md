---
id: 0999
title: Plan orders not pre-ticked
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
 - src/components/reports/ReportGenerator.tsx
tests:
 - tsc, eslint
---

## Prompt

already check na aye , hm kren check

## Response snapshot

Choosing a customer in a section now only shows its orders, unticked; Admin ticks "Add to SP" on each. Removing a customer (✕ / Clear all) still unticks its orders there. Step 2 hint updated.

## Outcome

- ✅ Impact: Nothing goes into the plan without Admin ticking it
- 🧪 Tests: tsc, eslint clean
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
