---
id: 0997
title: Explain deadline past test order
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["test-data", "shipment-plan", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

OR-9213-1 DUMMY Plan Home Kit · Deadline past · confirmation    26 Nov 2026    Confirmation approved 16 Nov 2026 , ye kia he ??

## Response snapshot

It is a test order made on purpose: deadline 26 Nov already passed (today 28 Nov, 2 days late), and its confirmation was answered on 16 Nov. The name's "Deadline past · confirmation" is only the test label of the case. Overdue orders stay in Deadline so they are not missed. Offered a red "Late 2 days" badge, or removing overdue test orders.

## Outcome

- ✅ Impact: Clarified
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: badge or not
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
