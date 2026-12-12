---
id: 1650
title: Sample title plain
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["portal","samples","ui"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/RequestTable.tsx
 - src/components/requests/CustomerRequests.tsx
tests:
 - none
---

## Prompt

sample me note heading ki trha q a rha he , bs sample likha ajaye na , ye jo itna bara bara likha he

## Response snapshot

On the customer's list (cards and table) and the sample page heading, a sample now shows "Sample request" instead of its note's first line; the "Sample" tag there is gone (redundant). The full note stays on the page under "What you need". Staff lists unchanged.

## Outcome

- Impact: no big note text as heading
- Tests: tsc PASS, eslint PASS
- Files: RequestTable.tsx, CustomerRequests.tsx
- Next prompts: deploy
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
