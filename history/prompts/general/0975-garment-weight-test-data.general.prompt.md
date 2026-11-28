---
id: 0975
title: Garment weight test data
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "test-data", "database"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (database: garment_weight; one-off script deleted)
tests:
 - none
---

## Prompt

ok , andazay se test data dal do ab , kia kia hona chahiye he , bs ye testing data hi he

## Response snapshot

Filled 156 test weights (empty boxes only) for the 4 styles that have sizes, each × its own catalog's fabrics × every size. 49 from panel W×H where every panel of the size was measured (area × GSM ÷ 1000 + 10% for rib/thread/labels); 107 guessed by size (Medium jersey 0.180 kg at 160 GSM, shorts 0.120, ±~8–11% per size step, kids sizes 2–14 from 0.47 to 0.89 of Medium) and scaled by GSM ÷ 160. Examples, SS Sports Round Neck Jersey: Polyzone 130 Small 0.169 / Large 0.210 / 2XL 0.255; Polyzone 160 Small 0.208 / Large 0.258. Global styles have no sizes, so none there. Test data, to be replaced by real weighed values.

## Outcome

- ✅ Impact: Grid filled with plausible test weights
- 🧪 Tests: none
- 📁 Files: 0 (data only)
- 🔁 Next prompts: replace with real weights
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
