---
id: 0672
title: Dummy orders real OR codes
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["dummy-data", "orders", "codes"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - dev DB: 12 dummy orders renamed DUMMY-101-1..112-1 → OR-1678-1..OR-1689-1, their 15 entries renamed to match
tests:
 - query: codes, entries, 0 DUMMY codes left, order_code_seq at 1689
---

## Prompt

order nmb OR- se start kro , dummy se nhi yr

(while working) jesa mera format he wo kro

## Response snapshot

Gave the 12 dummy orders numbers in the real format. Each number was taken from order_code_seq the same way a new order gets one, so they became OR-1678-1 … OR-1689-1 and the next real order will be OR-1690. Group code (OR-n), part_no 1 and order_group are set as on real parts. Shortfall and confirmation entry codes follow the order: OR-n-1-S1, OR-n-1-C1. The titles still start with "DUMMY" and the customers are DUMMY ones, so they are easy to find and delete. A first try with a regexp in a transaction failed on syntax, and nothing was changed by it.

## Outcome

- ✅ Impact: dummy orders look like real ones
- 🧪 Tests: query confirmed
- 📁 Files: DB only
- 🔁 Next prompts: delete the dummy data (titles DUMMY …) after testing
- 🧠 Reflection: using nextval means the counter moved on 12 numbers; when the dummy orders are deleted, those numbers stay unused

## Evaluation notes (flywheel)

- Failure modes observed: neon sql.transaction with an escaped regexp → syntax error (nothing applied)
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
