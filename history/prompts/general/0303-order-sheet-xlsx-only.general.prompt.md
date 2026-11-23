---
id: 0303
title: Order sheet xlsx only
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
 - src/components/requests/read-sheet.ts
 - src/lib/domain/sheet.ts
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint
 - 1000 random sheets, all xlsx → 1000/1000
 - .csv/.xls/.jpg → notXlsx message; broken .XLSX → unreadable
---

## Prompt

kia issue aye ? kitne pas hue ?
sirf excel hi dega customer

## Response snapshot

Listed results (100: 95→100; 1000: 1000; mutation 383) and the 8 issues fixed. Then removed CSV reading (csvText + parseCsv, ~33 lines), file input accept ".xlsx", new SHEET_MSG.notXlsx telling to Save As Excel Workbook for .xls/.csv. 1000 xlsx cases still pass.

## Outcome

- ✅ Impact: one file type, less code, no ANSI "???" risk
- 🧪 Tests: 1000/1000 xlsx
- 📁 Files: 3
- 🔁 Next prompts: permanent test script; Colors sheet; "No size" count
- 🧠 Reflection: dropping an unused input format removed a whole class of risks
