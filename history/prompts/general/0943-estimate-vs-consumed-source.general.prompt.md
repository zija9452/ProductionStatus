---
id: 0943
title: Estimate vs consumed source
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

esimate hamesha khud nikle ga , or consumed ??

## Response snapshot

Estimate: always computed live from panel sizes (orders before Printing for paper / before Transfer for fabric, plus waiting shortfalls). Consumed paper: "Paper used" comes from what Printing enters in its print runs (print_run table; metres as is, sq ft ÷ roll width; test prints excluded; shortfall re-prints added); beside it the formula estimate on the roll Printing used, and Difference = used − estimate. Consumed fabric: still the formula kg (not weighed) for orders through Transfer / Cutting, plus redone shortfalls.

## Outcome

- ✅ Impact: Clarified data sources; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: possibly record actual fabric kg used
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
