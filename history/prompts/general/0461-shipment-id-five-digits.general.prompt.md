---
id: 0461
title: Shipment ID five digits
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "db"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/shipment.ts
 - drizzle/0081_shipment_code_5_digits.sql
tests:
 - drizzle-kit migrate (applied)
 - DB check: next code 10001
---

## Prompt

5 digits ki ho na shipment

## Response snapshot

shipment_code_seq now starts at 10001 (min 10001; migration 0081 with RESTART, no shipments existed). Next ID shown: SH-10001.

## Outcome

- ✅ Impact: Shipment IDs SH-10001 onward
- 🧪 Tests: migration applied, sequence checked
- 📁 Files: see list
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: added RESTART by hand so the live sequence moves too
