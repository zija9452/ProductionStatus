---
id: 0693
title: Width height limit explained
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["width-height", "validation"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (explained src/lib/admin/schemas.ts `meters`)
tests:
 - none
---

## Prompt

Width and height: 10 meters at most. , mtlb ?

## Response snapshot

This is the Width & Height tab's input check. Every width and height is in meters, so a box can hold 0 to 10 (0.45 = 45 cm), with at most 3 decimals. Typing 45 or 70, meaning cm, is read as 45 or 70 meters, so it is refused with this message. An empty box is allowed. Asked whether they want to enter values in cm or inches instead, or want a different limit.

## Outcome

- ✅ Impact: rule explained
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: unit/limit choice
- 🧠 Reflection: the message could say "use meters, e.g. 0.45" more clearly

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
