---
id: 1519
title: Wipe all dummy data
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["data-cleanup","database","catalog","orders"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (data only; one-off scripts removed)
tests:
 - none (row counts checked after)
---

## Prompt

yes

(Follow-up) all order , mockup , invoices , product data , sb delte hogya he ?

(Answer to question "Delete what?") Everything

## Response snapshot

First tries failed before any delete (import/flag errors); counts confirmed nothing was lost. Then, in one transaction: deleted payment proofs, payments, invoice lines, invoices, notification reads, shortfalls, shipments, all requests (items, designs, files, history, messages, sheets, artwork, material cascade), price rows, customer docs, customer styles/fabrics, panel sizes, garment weights, styles, articles, categories, parts, fabrics, sizes; restarted MR/OR/SH/INV/shortfall code sequences at 1. Deleted 28 cloud files (0 failed). Then removed 45 leftover order_estimate rows (keyed by order code text, would clash with restarted codes). Kept users, customers, employees, departments, machines, couriers, print/paper options, terms, instructions, shortfall reasons, settings, admin log. Updated live-test memory.

## Outcome

- ✅ Impact: Clean database for real data.
- 🧪 Tests: none; every table recounted.
- 📁 Files: none
- 🔁 Next prompts: enter real data (Sizes → Fabrics → Catalog → Size Specs → W&H → Weights → Price list).
- 🧠 Reflection: Asked again before deleting orders; checked text-keyed tables after the cascade.

## Evaluation notes (flywheel)

- Failure modes observed: script runner flags; order_estimate not cascaded
- Graders run and results (PASS/FAIL): row counts PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
