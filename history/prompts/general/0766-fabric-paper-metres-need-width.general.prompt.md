---
id: 0766
title: Fabric and paper metres need width
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "roll-width", "metres"]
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

or paper nikalne k liye , printing me jo paper use hota he , us k liye ?? mjhe meter me janna he k kitna fabric use hoga , us me to need hogi na width janne ki ?

## Response snapshot

Yes: metres need the roll width, for both fabric and sublimation paper. Proposed: metres = panel area ÷ usable roll width, then a wastage %. A better method lays the panels in rows across the roll and needs no wastage guess. Asked for: each fabric's roll width, the paper roll width(s), and whether to use the simple area method or the rows method. No code changed yet.

## Outcome

- ✅ Impact: plan proposed, waiting on widths from owner.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner gives widths and picks a method → build it.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
