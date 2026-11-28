---
id: 0945
title: Snapshot spec sizes per order
stage: plan
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "data-snapshot", "architecture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (inspected src/lib/db/schema/request.ts, src/lib/requests/fabric-use.ts)
tests:
 - none
---

## Prompt

acha aesa bhi ho skta he k purane order ka spec ka sizealg ho , new ka alg kr dain hm , to is me bhi frk pry ga , to how i solve this

## Response snapshot

Confirmed: request_item stores only category + style name; panel W×H are looked up live from the style (loadOrders → styleOf), so editing a style's sizes changes every old order. Proposed two-layer fix (ERP "snapshot" practice): (1) copy the style's panels + W×H per size into the order item (jsonb) when the order is placed, used for both estimate and consumed, with a one-time backfill of existing orders from today's sizes; (2) freeze consumed results at stage (paper metres per roll at Printing; fabric kg + margin at Transfer/Cutting). Asked when to snapshot and for consent; ADR suggested.

## Outcome

- ✅ Impact: Plan proposed; awaiting user decision
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user picks snapshot moment and approves
- 🧠 Reflection: backfill can only use current sizes; history before today cannot be recovered

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
