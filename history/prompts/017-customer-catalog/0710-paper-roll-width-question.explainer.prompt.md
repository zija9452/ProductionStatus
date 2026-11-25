---
id: 0710
title: Paper roll width question
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["paper", "roll-width", "formula"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (read paper sizes from the DB)
tests:
 - none
---

## Prompt

63 width ?

## Response snapshot

63 was only my example, a common roll width (1.6 m). It was not the owner's figure. Their own Printing paper sizes are AMIR 64X200…64X500 and SEEING 60X200…60X500, so the rolls are 64 or 60 inches wide, with 200–500 m length. Redid the example: 124.47 m² is 76.6 m on a 64-inch roll and 81.7 m on a 60-inch roll. Recommended a Paper choice in the search (AMIR 64 / SEEING 60) that takes its width from those Printing sizes. Asked them to confirm the first number is the width in inches.

## Outcome

- ✅ Impact: corrected my assumed width with the owner's real paper
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: confirm the width reading; pending vs all; shortfalls; then build
- 🧠 Reflection: use the owner's data, not a typical value, in examples

## Evaluation notes (flywheel)

- Failure modes observed: an assumed example value read as fact
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
