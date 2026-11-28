---
id: 0994
title: Deadline window three days
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shipment-plan.ts
 - tests/unit/shipment-plan.test.ts
 - scripts/seed-dummy-plan.mts
tests:
 - tests/unit/shipment-plan.test.ts
 - tsc
---

## Prompt

lekin wo deadline jo hen hm wo dalty hen jo hmy yhn se dispatched krna hen , mtlb k 7 day courier k nhi count krte hen abhi . to ye thk he order aya or hm ne 7 day a dala he , mtlb k deadline 1-9 days ki, lekin abhi ye he k deadline se 3 din pehle k order ayen , wo courier wala section hta do , 1-7 days wala , bs 3 din wala aye

## Response snapshot

Deadline is the dispatch date (courier days not included), so the Deadline section now shows orders whose deadline is within 3 days or past (was 9). Hint text, comments and tests updated; DUMMY Plan seed's "8 days" order made "2 days" and reseeded.

## Outcome

- ✅ Impact: Deadline section matches how deadlines are entered
- 🧪 Tests: shipment-plan tests pass; tsc clean
- 📁 Files: 3
- 🔁 Next prompts: browser test
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
