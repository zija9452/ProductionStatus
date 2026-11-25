---
id: 0726
title: Total tile shows scope
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "totals"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (tile: fabric, then the customer or "All customers · n", and "Admin up to Transfer" / "through Transfer")
tests:
 - tsc, eslint clean; Edge screenshot with Customer: ss sports
---

## Prompt

ye bhi ho na k admin se - transfer tk me jitne orders hen us k fabric pr coz fabric select kr lia he , or isi trha customer to total estimate nazar aye , per order to he , total kahn se dekhun ?

## Response snapshot

The total is the tile at the top. Estimate already covers every order from Admin up to Transfer (all not yet through Transfer, except on hold or cancelled). Picking a fabric and/or a customer in All filters makes the tile show that total. To make this clear, the tile now reads:
- the fabric in bold
- then "ss sports" (or "All customers · n") and "Admin up to Transfer" ("through Transfer" on Consumed)
- the kg
- "needed · pcs · orders"
- the pcs not measured

Checked with the customer filter ss sports.

## Outcome

- ✅ Impact: the total says exactly what it covers
- 🧪 Tests: tsc/eslint; screenshot checked
- 📁 Files: 1
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
