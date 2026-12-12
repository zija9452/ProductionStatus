---
id: 1562
title: Order discount stays manual
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["compensation","discount","billing","decision"]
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

yhi thk he , bd me inv wala dekh le or dal de khud hi

## Response snapshot

Recorded the decision: the order's Discounted compensation stays a label (All Orders, reports). Whoever makes the invoice sees it and types the discount into the invoice's own Discount box by hand. No code change. Saved to memory (invoicing-pending).

## Outcome

- Impact: decision recorded, no code change
- Tests: none
- Files: none
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
