---
id: 0709
title: Margin input and formulas
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "paper", "weight", "formula"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

1. search k wakt hi de dega na dmin nhi ? ya alg rkhna he setting me , qk mjhe ye confirm nhi he ,or formula kia hoga weight and paer ka nikalne ka ?

## Response snapshot

Recommended putting the margin boxes in the search panel itself, so the user types them at search time and the result changes straight away, with no Settings page. Optionally remember the last value used. The formulas:
- panel area = (W + margin W) × (H + margin H)
- piece area = the sum of its panels
- order area = Σ piece area × qty per size
- m² = in² × 0.00064516
- kg = m² × GSM ÷ 1000
- paper m = m² ÷ roll width in m (in × 0.0254)

Paper counts only for lines that go through Printing.

Worked example (ss sports Small × 100, margin 0.5/0.5, 160 GSM): 1929.34 in² per piece → 124.47 m² → 19.92 kg. Paper on a 63 in roll ≈ 77.8 m.

Asked: the roll width, pending vs all orders, and shortfalls.

## Outcome

- ✅ Impact: formula agreed before building
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: roll width and scope answers, then build
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
