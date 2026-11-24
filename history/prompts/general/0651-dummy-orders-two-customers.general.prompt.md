---
id: 0651
title: Dummy orders into two customers
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - dev DB: request.customer_id of DUMMY-101-1..DUMMY-112-1
tests:
 - query: 6 + 6 orders, 15 shortfall/confirmation entries and 7 confirmations unchanged
---

## Prompt

bht zyda customer ka data de dia , sb entries ko bs do customer me kr do , same entry rlkhna , bs customer change kr do

## Response snapshot

Changed only the customer on the 12 dummy orders. The odd numbers (101, 103 … 111) went to DUMMY Dustin Sports and the even numbers (102 … 112) went to DUMMY Eagles United. The orders, quantities, departments, shortfalls and confirmations stay the same.

## Outcome

- ✅ Impact: the pending report now shows 2 customers with 6 orders each
- 🧪 Tests: count query
- 📁 Files: DB only
- 🔁 Next prompts: delete the dummy data after testing
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
