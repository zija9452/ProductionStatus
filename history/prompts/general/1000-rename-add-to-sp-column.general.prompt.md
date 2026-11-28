---
id: 1000
title: Rename Add to SP column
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
 - none
---

## Prompt

Add to SP , is ki jga add likh do bs

## Response snapshot

Renamed "Add to SP" to "Add" in the picker's column heading, the Step 2 hint and comments.

## Outcome

- ✅ Impact: Shorter label
- 🧪 Tests: none (text only)
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
