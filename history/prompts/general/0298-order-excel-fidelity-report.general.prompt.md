---
id: 0298
title: Order Excel fidelity report
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-sheet","excel","report"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (report only)
tests:
 - node exceljs round-trip test (numFmt 00, blank header, duplicate header, missing size, date)
---

## Prompt

ye excel q customer wali bhi store krte hen , excel to hamesha perfect ani chahiye he na , is me to data chnage k chances nhi hoty hen ?? to hta do customer wali save nhi kren ge , ye ok ki report do k extract data 100% thk ho , jese upload kia he customer ne same wesa hi ho bs

## Response snapshot

Report: extraction (read-sheet.ts + parseSheetRows) is not 100% faithful. Verified silent losses: number with "00" format "07"→"7"; rows without Size dropped; blank-header columns dropped; duplicate headers overwrite; dates become JS Date strings. Intended changes: size aliases, trim, Sr No, Orders sheet only, Qty expand. Recommended keeping the original Excel (only exact copy, proof, few KB) and hardening the reader (respect number format, error on missing Size with data, blank/duplicate headers, clean dates). Asked owner to pick (1) harden + keep original or (2) harden + stop saving; no deletes without confirmation.

## Outcome

- ✅ Impact: owner informed before removing the only exact copy
- 🧪 Tests: exceljs round-trip script
- 📁 Files: none
- 🔁 Next prompts: owner's choice (1)/(2)
- 🧠 Reflection: "Excel is always perfect" was not true for the reader
