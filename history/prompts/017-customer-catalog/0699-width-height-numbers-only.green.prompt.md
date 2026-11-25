---
id: 0699
title: Width height numbers only
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["width-height", "input", "validation"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/PanelSizesAdmin.tsx (numberOnly on typing, tidy on save)
tests:
 - tsc, eslint clean; sanity run of the two helpers (18in→18, 1.2.3→1.23, abc→"", .5→0.5, 18.→18, 20.12345→20.123, -4→4)
---

## Prompt

sirf  umber hi a skty hen na ?? input me in k ??

## Response snapshot

Before this, letters could be typed, though Save refused them. Now a width or height box takes only a number as it is typed: digits and one point, at most 5 digits before the point and 3 after. Letters, minus signs and a second point never appear. On Save, ".5" becomes 0.5 and "18." becomes 18. The server still checks the same rule.

## Outcome

- ✅ Impact: only numbers can be entered
- 🧪 Tests: helper sanity run; tsc/eslint
- 📁 Files: 1
- 🔁 Next prompts: product cover/rename/delete placement; terms fallback; delete test data; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
