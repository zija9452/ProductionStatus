---
id: 0308
title: Download gives customer's Excel
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-sheet","excel","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderDetails.tsx
tests:
 - npx tsc --noEmit; eslint (owner browser check pending)
---

## Prompt

jb download click kren to customer ki excel file download ho jaye na ,

## Response snapshot

OrderItems: the two links ("⬇ Customer's file" + "⬇ Download Excel") became one "⬇ Download Excel": the customer's original file when there is one (and files are allowed), else the J&S generated workbook (/api/orders/[code]/excel) for form-filled sheets.

## Outcome

- ✅ Impact: one download, the customer's own file
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: the J&S workbook stays only where no file exists
