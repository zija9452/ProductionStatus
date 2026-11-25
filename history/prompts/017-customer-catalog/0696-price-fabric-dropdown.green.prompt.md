---
id: 0696
title: Price fabric dropdown
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["price-list", "fabric", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/PriceAdmin.tsx (fabric: dropdown of own fabrics with GSM)
 - src/app/(staff)/app/administration/actions.ts (savePriceRow: own fabric only; an older row may keep its fabric)
tests:
 - tsc, eslint clean
---

## Prompt

fabric nhia rha he fabric me , q ?

## Response snapshot

The cause: the Price list's Fabric field was a free-text box with hidden suggestions, which only showed while typing. Changed it to a dropdown of the customer's own fabrics from their Fabrics tab, each with its GSM (e.g. "Interlock · 160 GSM"). If the customer has none, it says to add them on the Fabrics tab. The server accepts only the customer's own fabric, though an older row may keep its fabric.

## Outcome

- ✅ Impact: fabrics visible and chosen from the list
- 🧪 Tests: tsc/eslint
- 📁 Files: 2
- 🔁 Next prompts: product cover/rename/delete placement; delete test data; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: a hidden datalist read as "no fabrics"
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
