---
id: 0637
title: Dummy shipments for pictures test
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "test-data", "seed"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0637-dummy-shipments-for-pictures.general.prompt.md
tests:
 - query after insert: 5 shipments with item qty totals
---

## Prompt

first could u enter the dummy data of shipment , around 5 enries.

## Response snapshot

Inserted 5 dummy shipments SH-10130..SH-10134 (one transaction, one-off script, deleted afterwards) on the shared Neon DB, for DUMMY customers, couriers DHL/Fedex/UPS/Skynet/DHL Linker, dates 2026-11-19..23, box 1/2, weights 8.50-17.50, tracking DUMMY7xxxxx, created by user `shipment`. Box total qty needs shipment items, so 8 dummy orders DUMMY-11..DUMMY-52 (holder done, title "DUMMY kit ...") were added as items (qty 65/60/50/80/65). No pictures, so all 5 show in To photograph.

## Outcome

- ✅ Impact: test data ready for the Shipment Pictures end-to-end test
- 🧪 Tests: select confirmed rows and qty
- 📁 Files: this PHR (no code changes)
- 🔁 Next prompts: upload test as shipment.pictures; later delete DUMMY orders/shipments
- 🧠 Reflection: the data is on the live DB too (same Neon)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
