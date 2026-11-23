---
id: 0492
title: History design best practice question
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["architecture", "history", "advice"]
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

hm ne ye sb history me q  rkha he ? db me alg cols nhi bnaye ?

is it best practice or not ? with 100% truth ?

## Response snapshot

Explained the choice (one event log as audit trail; some facts already columns/tables). Honest verdict: keeping a history/audit log is best practice; reading business facts back out of it by matching free-text action strings ("Cutting completed") is not — it is fragile (a renamed text or a move without a row breaks numbers, as with OR-1003-2). Best practice: typed event kind (enum) + structured data (jsonb), and the facts read often kept as columns/tables updated in the same transaction. Suggested a staged fix and an ADR.

## Outcome

- ✅ Impact: clear verdict for the owner
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner decides on the refactor / ADR
- 🧠 Reflection: none
