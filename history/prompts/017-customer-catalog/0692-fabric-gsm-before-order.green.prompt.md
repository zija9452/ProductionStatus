---
id: 0692
title: Fabric GSM before Order
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "form", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/CatalogForms.tsx (NameOrderForm `afterName` slot)
 - src/components/admin/FabricsAdmin.tsx (GSM in that slot)
tests:
 - tsc, eslint clean
---

## Prompt

fabric me pehle gsm then order,

## Response snapshot

The fabric form now runs Name → GSM → Order → Active. The other forms using NameOrderForm are unchanged. The fabric table's column order (Order, Fabric, GSM, Status) was left as it is, and I offered to change it too.

## Outcome

- ✅ Impact: field order as asked
- 🧪 Tests: tsc/eslint
- 📁 Files: 2
- 🔁 Next prompts: product cover/rename/delete placement; delete test data; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
