---
id: 0378
title: Print Revs whole numbers
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","test-print","revisions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - tests/unit/order-flow.test.ts
tests:
 - unit 442 passed
---

## Prompt

submit tp rev 1.1 is trha na aye , qk ab hm ne decimal point ka concept remove kr dia he

## Response snapshot

printVersion / nextPrintVersion return whole numbers: internal backs (Checker / Incharge) keep the number, only the
customer's test print changes make a new one. Button reads "Submit TP Rev 1"; lists, panels and server revision folder
follow. TP numbering still starts at 1 (asked owner if it should start at 0 like mockups).

## Outcome

- ✅ Impact: no 1.1 on orders
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: TP from 0?; browser check; commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
