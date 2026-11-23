---
id: 0460
title: Shipment ID shown and next free
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shipments.ts
 - src/components/work/Shipments.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

ek wakt me ek hi shipment bnaye ga , lekin agr aesa na ho to bs db me check kr ;ena k is id ki shipmen the ya nhi ho to usse agy ka nmb pr bna lena .

## Response snapshot

The form now shows the next number (SH-1001) read from the DB sequence without reserving it. On save the sequence gives the next free number, so if someone saved that ID first, this one gets the one after; the toast names the saved ID. Numbers never repeat (sequence + unique code).

## Outcome

- ✅ Impact: Shipment ID visible on the form, never duplicated
- 🧪 Tests: tsc + eslint clean
- 📁 Files: see list
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: the sequence already gave "next free"; only the preview was missing
