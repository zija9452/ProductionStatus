---
id: 0421
title: Flow after test print approved
stage: explainer
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-flow", "test-print", "explainer"]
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

tp approved hogya he , ye kahn tk jata he ?? pd me to nhi jata na ?

## Response snapshot

From allowedOrderActions: after the customer approves, the order is with Admin (test print approved, no pending Rev) → Admin "Send to Filing Incharge" → Incharge "Assign" a designer → designer makes all sizes and "Submit Rev" → Filing Checker "Checked" → Filing Incharge "Approve · send to production" → production (Printing or straight to Cutting, then the stages to Packing / dispatch). So it does not go to production directly; it reaches production only after the full-size files are made and checked.

## Outcome

- ✅ Impact: owner knows the path after TP approval
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: OR-1003-2 is now at the first step (Admin)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
