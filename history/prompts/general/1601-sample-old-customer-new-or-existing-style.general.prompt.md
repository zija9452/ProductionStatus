---
id: 1601
title: Sample old customer style choice
stage: plan
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sample","planning","catalog"]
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

4. For an old customer, Admin picks their existing style and writes in the note what is changing (e.g. "chest 2 inches bigger"). is me bhi new and purane dono ho skty hen ,

## Response snapshot

Agreed: any customer (new or old) can have a sample on an existing style (with changes noted) or on a new style. Admin's approval step gets one picker with two choices: "Existing style" (pick Category → Product → Style; note what changes) or "New style" (add it in Administration, or a quick "+ New style" from the sample). Repeated the 3 open questions (several products per sample, pieces/size at approval, auto switch-on after approval).

## Outcome

- Impact: plan only, no code
- Tests: none
- Files: none
- Next prompts: owner answers 3 questions; then spec 020-sample-request
- Reflection: style choice is per sample, not per customer type

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
