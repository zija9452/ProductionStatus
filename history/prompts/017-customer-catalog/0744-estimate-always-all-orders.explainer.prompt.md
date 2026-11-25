---
id: 0744
title: Estimate always all orders
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "estimate", "performance"]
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

estimate to total hi aye ga , qk admin se transfer tk current sb chahiye hen , ye fix he

## Response snapshot

Agreed: Estimate always shows every order from Admin up to Transfer (and waiting shortfalls), no date limit; it stays small by itself because orders leave it at Transfer. Only Consumed grows forever, so a default range (e.g. this month or last 3 months) would apply to Consumed alone; asked which range. No code change.

## Outcome

- ✅ Impact: rule recorded; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks the Consumed default range.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
