---
id: 1612
title: Sample add another article
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","ui","consistency"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SampleDecision.tsx
tests:
 - none
---

## Prompt

add more article ka option do jese mockup me tha

## Response snapshot

Approve pop-up now works like the mockup form: tiles until the first article; then the dashed "+ Add another article" button (same look as the mockup form). Pressing it shows the category chips and tiles under the cards (with Close); picking one adds its card and hides the tiles again.

## Outcome

- Impact: add more articles like in mockups
- Tests: tsc PASS, eslint PASS
- Files: SampleDecision.tsx
- Next prompts: Make sample order
- Reflection: picker shown under the cards because the pop-up is already a dialog

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
