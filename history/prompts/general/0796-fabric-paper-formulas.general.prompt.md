---
id: 0796
title: Fabric and paper formulas
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "explainer"]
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

formula likhwao short me , kia kia lgaya he fabric and paper k liye ?

## Response snapshot

Short formulas.

Fabric:
- (W + margin) × (H + margin) in² per panel, summed over pieces;
- × 0.00064516 gives m²;
- × GSM ÷ 1000 gives kg;
- a shortfall counts only its part's panels;
- counted until Transfer.

Paper:
- the layout uses panel W × H with no margin;
- 0.5" gap between panels and at every edge;
- panels may turn 90°;
- the shortest of 6 orders is kept;
- length ÷ 39.37 gives metres, on each roll width;
- counted until Printing.
- Used is the sum of the non-test print runs; sq ft is turned into metres with × 144 ÷ width ÷ 39.37.
- Difference is used − estimate.

## Outcome

- ✅ Impact: explanation only.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
