---
id: 1051
title: Whole order not counted again
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["explainer", "fabric-use", "shortfalls"]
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

it means that whole order pieces are not shown again , bcz obv it will damage the calculation

## Response snapshot

Confirmed: once an order is through Transfer its own row never returns to Estimate (fabricRows: `own = o.consumed ? [] : [...]`, src/lib/domain/fabric-use.ts:168). A shortfall counts only its own pieces and only the part being remade (partPanels + area with r.qty, :139-141), so the order's fabric is counted once and the shortfall adds only the extra (1.67 + 0.63 = 2.30 kg, not 1.67 twice). In the two-row exception the shortfall row is also only the extra fabric. Extra safeguard: the order's and a redone shortfall's kg are saved at Transfer (spec 018, frozenKg, :142, :148), so later style edits do not change used figures.

## Outcome

- ✅ Impact: user's understanding confirmed; no double counting. No code changed.
- 🧪 Tests: none run this turn (covered by tests/unit/fabric-use.test.ts, passed in PHR 1050)
- 📁 Files: none changed
- 🔁 Next prompts: Consumed date rule for redone shortfalls (offered in PHR 1050)
- 🧠 Reflection: short confirmation was enough; facts already verified last turn.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
