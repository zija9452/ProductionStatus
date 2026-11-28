---
id: 0974
title: Garment weight shadow gradient strip
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "ui", "css"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/GarmentWeightsAdmin.tsx
tests:
 - tsc, eslint
---

## Prompt

nhi a rhi he yr

## Response snapshot

Cause: the table uses border-collapse, and a table cell's box-shadow is not painted there, so both shadow attempts were invisible. Replaced with a 1px right border plus an ::after strip (10px wide, black 10% → transparent gradient) just right of the fixed Fabric / Size column, on the header and every fabric row; pointer-events none.

## Outcome

- ✅ Impact: Visible line and shadow on the fixed column's right
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: confirm in browser
- 🧠 Reflection: should have known box-shadow fails on collapsed table cells

## Evaluation notes (flywheel)

- Failure modes observed: two fixes shipped without checking why the first didn't show
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
