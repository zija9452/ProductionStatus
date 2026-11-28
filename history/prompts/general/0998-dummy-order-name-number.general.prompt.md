---
id: 0998
title: Dummy order name number
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["test-data", "explainer"]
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

mtlb ye to OR-9039-1 DUMMY Away Kit 39 yeorder name he 39?

## Response snapshot

Yes, "DUMMY Away Kit 39" is the whole order name of a test order from the earlier Fabric-use seed (scripts/seed-dummy-paper.mts): "DUMMY" + random Home/Away/Training/Third + "Kit" + its serial (39 = OR-9039). It is not a quantity. The newer ones are "DUMMY Plan … Kit · <case>". Real orders show the customer's own name (e.g. "Salt City"). Offered to rename test orders to real-looking names.

## Outcome

- ✅ Impact: Clarified
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
