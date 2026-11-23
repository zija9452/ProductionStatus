---
id: 0300
title: Order sheet keeps all, no refuse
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
tests:
 - npx tsc --noEmit; eslint
 - tsx script: template 6 rows (07 kept); missing size → Size ""; blank heading → "Column E"; duplicate → "Front Name (2)"; empty row skipped
---

## Prompt

ruke nhi , nhi he to empty saved ho jaye, 100% whi data aye bs

## Response snapshot

parseSheetRows no longer refuses for missing size / blank heading / duplicate heading: every row and column with data is kept (Size "", "Column E", "Name (2)"); fully empty rows/columns and Sr No skipped. Read-back checker kept (stops only on a reading fault). noRows message updated. Still refused by earlier owner rules: Qty invalid, DUMMY rows, >2000 pieces, no Size heading.

## Outcome

- ✅ Impact: saved data = customer's cells, empties stay empty
- 🧪 Tests: script cases
- 📁 Files: 1
- 🔁 Next prompts: count rows without size in totals ("No size" chip); Colors sheet
- 🧠 Reflection: pieces without a size are not in size counts yet
