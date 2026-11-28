---
id: 0985
title: Shipment plan dummy orders
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "test-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dummy-plan.mts
tests:
 - loader run against DB (sections per customer)
---

## Prompt

dummy wolves rush me a rha he lekin deadline me nhi q ?? customer to aye lekin jo us k order slect kr liye wo na ayen na , ya is k order hi nhi hen or ?? order bnao yrr , sb k 10++

## Response snapshot

Explained: a customer shows in a section only if it has orders there; Wolves had none in Deadline (its orders were Rush / after approval), so it was correct. Picked orders never repeat in a lower section. Added scripts/seed-dummy-plan.mts: 12 orders per DUMMY customer (OR-9101-1 … OR-9220-1, "DUMMY Plan …"): 2 Rush, 3 Deadline (one on confirmation, one past), 4 after approval (TP 12 days ago, confirmation 10 days ago, 15-day-old order, partly shipped in SH-TEST-n), 3 Remaining. 120 orders, 10 TEST boxes; every customer now in all 4 sections; some on fabrics without weights show "No weight". `clean` argument removes them.

## Outcome

- ✅ Impact: Every customer testable in every section
- 🧪 Tests: loader verified per customer
- 📁 Files: 1
- 🔁 Next prompts: browser test
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: earlier test data too thin per customer
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
