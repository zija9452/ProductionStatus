---
id: 1623
title: Sample shortfalls same as orders
stage: explainer
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","shortfall"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

or shortfall wese hi chle gi jese hmari order me hoti he >/

## Response snapshot

Yes, checked in code: shortfalls work on any type "order" request; the sample's part is one. Its piece rows are found by the item's mockupCode + sheetNo, which match the sheet saved with it (SR-n, 1); parts (Front/Back…) come from the sample article's style via sourceItemId, like an order from a mockup; codes become SR-n-k-S1; the stage and Admin shortfall lists don't filter samples out. No change needed.

## Outcome

- Impact: confirmation only
- Tests: none (no code change)
- Files: none
- Next prompts: browser test of a sample order through a stage
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
