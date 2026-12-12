---
id: 1570
title: Delete test customer
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["data","customer-delete"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none (database only)
tests:
  - none
---

## Prompt

test customer bhi delte kr do

## Response snapshot

Deleted the customer "test" (no orders or other data) with its login and sessions; 1 customer is left (ss sports).

## Outcome

- Impact: test data removed
- Tests: none
- Files: none
- Next prompts: Gmail sending setup
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
