---
id: 0765
title: Fabric need and roll width
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "explainer", "roll-width"]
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

yr ye jo mene fabric need nikala he , kia mtlb ? is me fabric ki width height kia hogi , heoght ko choro , width kia hogi ?

## Response snapshot

Explained src/lib/domain/fabric-use.ts: fabric need is weight (kg) = sum of panel areas (W+margin × H+margin, inches) → m² × GSM ÷ 1000. Roll width is not used and is not needed for kg, since GSM is weight per m². Roll width (e.g. 60"/72") only matters to turn it into running metres and for cutting wastage; offered to add a roll width per fabric plus a wastage % if they want metres.

## Outcome

- ✅ Impact: explanation only, no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe add roll width + wastage % per fabric for running metres.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
