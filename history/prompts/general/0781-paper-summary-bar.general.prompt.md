---
id: 0781
title: Paper summary bar
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "ui", "tiles"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - tsc clean
---

## Prompt

to is ki ui bhi thk kr do , ek hi line me ye alg CARDS TILE WEIRD NHI LG RHE ? OR KIA UI HONI CHAHIYE HE IN KI

## Response snapshot

Paper and fabric are separated because they are different measures: the paper is one total, while fabric has one card per GSM.
- Printing paper is now a full-width summary bar. Estimate shows metres on each roll; Consumed shows used | estimate | difference.
- Under a small "By fabric" label come the fabric cards, in the strip as before.

## Outcome

- ✅ Impact: clearer hierarchy, paper ≠ fabric cards.
- 🧪 Tests: tsc clean
- 📁 Files: FabricUse.tsx
- 🔁 Next prompts: browser look.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
