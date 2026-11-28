---
id: 0996
title: Rush test deadlines three days
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["test-data", "shipment-plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dummy-plan.mts
tests:
 - DB check: max rush deadline 3 days
---

## Prompt

rush 3 din k andar andar hota he , to abhi jo rush k badge hen un me date 3 din tk kr do bs zyada nhi

## Response snapshot

Seed's Rush orders now have deadlines 3 days and 1 day ahead (were 6 and 4); reseeded. Checked all open rush orders: 26, latest deadline 3 days ahead; none needed moving.

## Outcome

- ✅ Impact: Rush test data within 3 days
- 🧪 Tests: DB check
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
