---
id: 1002
title: Plan PDF columns and line gap
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/shipment-plan-pdf.ts
 - src/lib/reports/shipment-plan-excel.ts
tests:
 - tests/unit/shipment-plan.test.ts
 - tsc, eslint
---

## Prompt

Shortfall Dept Shortfall
Dept Qty ye na aye shipment plan me , or ye is ki width order name ko de do

agr se koi cheez usi col ki jga na hone pr dusri line me a rhi he to dono k beech thora sa gap or do

## Response snapshot

Removed Shortfall Dept and Shortfall Dept Qty from the Shipment plan PDF and Excel (16 columns now); Order Name takes their width (PDF "*" column, Excel 60 → 96). In the plan PDF a value that wraps to a second line gets a little gap between lines (line height 1.3).

## Outcome

- ✅ Impact: Wider order name, easier to read wrapped cells
- 🧪 Tests: 13 pass; tsc/eslint clean
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: not visually checked

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
