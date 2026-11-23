---
id: 0487
title: Packed list shows pieces left
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "packing", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

or packed me ye order full qty dikha rha he jb k is ka partial me bhej chuki hun C:\Users\Administrator\Pictures\Capture.PNG

(mid-turn) C:\Users\Administrator\Pictures\Capture.PNG ui kharab krdi

## Response snapshot

List rows now carry `shipped` (sum of shipment_item qty). Pieces column for a partly shipped order (not done) shows "9 / 19" on one line (left / all, "/ 19" muted), "10 of 19 shipped" on hover. First try used two lines, which the owner found messy; changed to one line.

## Outcome

- ✅ Impact: Packed shows what is left
- 🧪 Tests: tsc + eslint clean
- 📁 Files: see list
- 🔁 Next prompts: owner check
- 🧠 Reflection: keep table cells one line

## Follow-up prompt

ye bhi acha nhi he

## Follow-up response

Pieces now shows only the pieces left (9), plain like other rows; "10 of 19 shipped" on hover; the Status column already says "Partially dispatched".
