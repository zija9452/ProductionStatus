---
id: 0940
title: Fabric paper formula simple
stage: explainer
date: 2026-11-28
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

same he jese fabric ka he ?? usi trha paper ka bhi ?? formula easy way me samjhan a,

## Response snapshot

Yes, same idea: both add something to each panel's W and H, multiply for area, add all panels × pieces. Fabric adds the page's cutting margin and turns area into kg via m² × GSM ÷ 1000; paper adds a fixed 0.5" and turns area into metres via ÷ roll width ÷ 39.37. Worked example with a 22 × 31.5 Front panel (fabric 1" margin, 160 GSM ≈ 0.077 kg; paper 64" ≈ 0.29 m, 60" ≈ 0.30 m).

## Outcome

- ✅ Impact: Explained both formulas side by side; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: example margin of 1" is illustrative; real margin comes from the page

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
