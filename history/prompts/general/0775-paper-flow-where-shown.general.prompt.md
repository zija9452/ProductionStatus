---
id: 0775
title: Paper flow and where shown
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["printing-paper", "fabric-use", "explainer"]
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

flow kia he , show kahn hoga ?

## Response snapshot

Shown only to Admin, at Overview → Fabric use: the Estimate / Consumed switch, the columns, the tile, and the side panel with the roll picture.

Flow:
1. A new order shows in Estimate with metres for 60" and 64".
2. Printing completes and writes its print run.
3. After Transfer the order moves to Consumed: estimate on the used roll, used, difference.
4. A shortfall found at Transfer or later waits in Estimate as its own row. Once printed again, its metres are added to the order's used figure in Consumed.

Noted: between Printing and Transfer the order stays in Estimate, the same as fabric.

## Outcome

- ✅ Impact: explanation only.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: browser check.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
