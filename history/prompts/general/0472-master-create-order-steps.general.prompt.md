---
id: 0472
title: Master create order all steps
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "order", "plan"]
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

is packed tk pohnchne me jitne bhi lgty hen step sb hone chahiye hen is maser create order me

## Response snapshot

Checked which stages keep data: only Printing (print_run) and Transfer (transfer_run) have fields; Designing keeps designer + machine; Cutting, Received, Stitching, Finishing, Packed only record completion. Proposed the master form sections (Order, Article, Designing, Printing, Transfer, then completion rows for each stage written on save, landing at Packed) and asked: required vs optional, and who can use it.

## Outcome

- ✅ Impact: full field list for confirmation
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner answers 2 questions, then build
- 🧠 Reflection: none
