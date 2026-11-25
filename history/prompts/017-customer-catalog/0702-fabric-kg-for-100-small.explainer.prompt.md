---
id: 0702
title: Fabric kg for 100 small
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "weight", "calculation"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (read panel_size and fabric for ss sports · Round Neck Jersey)
tests:
 - none
---

## Prompt

small ka mene size de dia he , ab mere pas small k 100 pieces bnane hen , kitna kg fabric chahiye he ?

(during the work) polyzone 1690 ka hi order he
(then) 160

## Response snapshot

ss sports · Round Neck Jersey · Small, Polyzone 160 GSM.
- Panel area per piece: 1829.1257 sq in (Front 699.67, Back 699.67, 2 sleeves 185.64 each, Neck 40.5, Twill Tape 18) = 1.18008 m².
- 100 pieces = 118.008 m² × 160 g/m² = 18.88 kg.
- Without the twill tape (often a different material) it is 18.70 kg.

This is the net panel area only, with no cutting wastage or gaps between panels. With 10% wastage it is about 20.8 kg, but the real wastage rate is the owner's to give. Offered to show this in the app.

## Outcome

- ✅ Impact: answer from the saved data
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: wastage % and whether to add a weight calculator
- 🧠 Reflection: "1690" was a typo for 160 GSM, which the owner corrected

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
