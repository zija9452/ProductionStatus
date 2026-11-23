---
id: 0307
title: Order sheet shown exactly as file
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-sheet","excel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/sheet.ts
 - src/lib/requests/schemas.ts
 - src/lib/db/schema/request.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/requests/OrderWizard.tsx
 - tests/unit/read-sheet.test.ts
tests:
 - npx vitest run → 432 pass (new exact test); tsc; eslint
---

## Prompt

kch bhi jan kr na ho , na size , na headings

## Response snapshot

parseSheetRows now also returns `exact` (the file's heading row and untouched cells for the same rows, all columns with a heading or data incl. Sr No). Saved in order_sheet.given.exact (jsonb, no migration), allowed by zod. SheetPreview shows exact when present (headings as typed, not uppercased; spaces and line breaks kept) in the wizard and order details. Normalised rows stay internal for counts (Small+S → S), Qty, shortfalls and the J&S Excel download.

## Outcome

- ✅ Impact: what people see = the customer's file
- 🧪 Tests: 432/432
- 📁 Files: 6
- 🔁 Next prompts: whether size chips / J&S download should also use the customer's own size words
- 🧠 Reflection: two layers (shown exact, counted normalised) keep production logic safe
