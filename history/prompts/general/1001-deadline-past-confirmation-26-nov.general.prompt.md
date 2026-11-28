---
id: 1001
title: Deadline past confirmation 26 Nov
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
 - DB update count
---

## Prompt

OR-9213-1 DUMMY Plan Home Kit · Deadline past · confirmation    26 Nov 2026    Confirmation approved 16 Nov 2026    Stitching    36    8.01 kg , or ye yr is ki confirmation date kro 26 ki

## Response snapshot

Set the confirmation answered date to 26 Nov 2026 for OR-9213-1 and the same "Deadline past · confirmation" test order of every DUMMY customer; seed changed to 2 days ago so a reseed keeps it.

## Outcome

- ✅ Impact: Shows "Confirmation approved 26 Nov 2026"
- 🧪 Tests: DB update count
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
