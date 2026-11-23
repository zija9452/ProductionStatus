---
id: 0299
title: Order sheet exact reading checker
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-sheet","excel","checker"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/sheet.ts
 - src/components/requests/read-sheet.ts
tests:
 - npx tsc --noEmit; eslint both files
 - tsx script: template (DUMMY removed) → 6 rows, 07/05 kept; 00-format number, missing size, blank heading, duplicate heading, date, formula, empty row
---

## Prompt

to 100% whi save ho jo customer ne dihe file , hm double double cross check nhi kr skty pd me , tm checker lga do

## Response snapshot

read-sheet.ts: `shownText(cell)` — numbers keep "00…" format zeros, dates as YYYY-MM-DD, formulas their result. parseSheetRows checker: refuses upload with row/column when a row has data but no Size, a column has data but no heading, two columns share a name, or any saved cell differs from the file's cell (size compared as normalised). Original Excel saving kept unchanged. Found: template's "Colors" sheet (CMYK) is never read — offered to carry it.

## Outcome

- ✅ Impact: no silent data loss on upload; customer told exactly which cell to fix
- 🧪 Tests: script cases all as expected
- 📁 Files: 2
- 🔁 Next prompts: Colors sheet reading; date shown as 2026-01-07 not customer's format
- 🧠 Reflection: refusing with a clear message beats quietly fixing data
