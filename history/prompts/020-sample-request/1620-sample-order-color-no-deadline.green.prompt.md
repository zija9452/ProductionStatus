---
id: 1620
title: Sample order color type no deadline
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","order"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
 - src/components/work/QuickForward.tsx
 - src/lib/requests/workflow.ts
tests:
 - none
---

## Prompt

color tyoe : neon/Normal (just like we ask in order) , sizes ya qty , or bs fabric , or kia size bnwana he jitne bhi bnwane hon, then place order, is me koi deadline nhi hoti ye chahiye hi jldi hoty hen ,

## Response snapshot

Sample order pop-up: Fabric, Color type (Normal / Neon/Fluorescent, as on orders), pieces per size; button "Place order". Server saves colorType on the item. No deadline for samples: Forward doesn't ask and the server doesn't require one.

## Outcome

- Impact: pop-up matches the order's fields; no deadline
- Tests: tsc PASS, eslint PASS, unit run
- Files: see list
- Next prompts: invoice/discount, reports
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
