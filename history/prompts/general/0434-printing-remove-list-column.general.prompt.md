---
id: 0434
title: Printing list remove List column
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["admin", "printing", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/ProductionAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

list hta do ye alg alg hen

## Response snapshot

Removed the "List" column from the Printing / Transfer lists (each chip is one list already); they show Order, Name, Status. "Sizes & GSM" keeps S.No, Paper brand, Paper size, Paper GSM, Status.

## Outcome

- ✅ Impact: less clutter
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/admin/ProductionAdmin.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
