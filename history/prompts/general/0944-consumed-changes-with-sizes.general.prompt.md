---
id: 0944
title: Consumed changes with sizes
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["printing-paper", "fabric-use", "data-snapshot"]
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

mtlb agr bd me code change krun to frk pry ga consumed pr , jes eabhi w-60 inch a rhi he bd me 58 hui to consumed pr frk pry ga ?? or fabric ka koi issue nhi he na >

## Response snapshot

Yes: consumed figures are recomputed live. If a panel W/H (e.g. 60 → 58), the formula, or the cutting margin changes later, past consumed paper estimate and Difference change, and fabric consumed kg changes too (worse for fabric, since nothing is stored). Printing's "Paper used" does not change (stored in print runs), and a renamed roll size does not change past runs. Best-practice fix: freeze (snapshot) the figures in the DB when an order passes Printing (paper metres per roll) and Transfer/Cutting (fabric kg + margin used); estimate stays live. Asked for consent before building it (DB change); suggested an ADR.

## Outcome

- ✅ Impact: Flagged a data-stability gap in consumed figures; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user approves snapshot feature or not
- 🧠 Reflection: margin is chosen on the page, so even same-day views can differ

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
