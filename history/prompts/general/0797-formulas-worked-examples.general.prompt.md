---
id: 0797
title: Formulas worked examples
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
 - layOut run on one and ten size-S pieces
---

## Prompt

ek ek kr k example k sath
ek ek kr k example k sath , or paper me each panel k beech bhi gap rkha he na 0,5 inch ka jese fabric me , or side se phr khud hi gap hoga 0.5 ka

## Response snapshot

Worked examples on the size-S panels:
- **Fabric:** the Front works out to 726.79 in², 0.469 m² and 0.075 kg. One S piece is 0.199 kg; 10 pieces are 1.99 kg. A 2-piece Front shortfall is 0.150 kg.
- **Paper:** there is a 0.5" gap between panels and 0.5" at every edge. One S piece takes 41.17" = 1.05 m (width check 59.98" ≤ 60"). 10 pieces take 8.78 m.
- **Consumed:** a 9 m print against an 8.78 m estimate gives +0.22 m. 250 sq ft on a 64" roll is 14.29 m.

## Outcome

- ✅ Impact: explanation only.
- 🧪 Tests: layOut check
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
