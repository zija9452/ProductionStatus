---
id: 0301
title: Order sheet 100 reading cases
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-sheet","excel","tests"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/read-sheet.ts
tests:
 - 100-case script through readOrderSheet (real .xlsx/.csv files): 95/100 first run, 100/100 after fixes
---

## Prompt

100 cases bnao aese , sb ka result btao kia aya
(mid-turn) mtlb exact save hi nhi ho skti , 100% same ?? mjhe nhi pta customer kese file dega , to hamesha thk honi chahiye he na

## Response snapshot

Ran 100 cases (numbers/formats 20, text 20, sizes 15, Qty 12, structure 21, formulas/dates/hidden/CSV 12). First run 95/100: failed 0.00, #,##0, 0% formats, TRUE boolean, semicolon CSV. Fixed in read-sheet.ts: shownNumber (00 / 0.00 / #,##0 / %), TRUE/FALSE, CSV separator from first line (, ; tab). Second run 100/100. Explained: original file saved byte-exact always; extracted rows match what Excel shows for all tested cases; rare custom formats (currency, colours, fractions) keep the value but may look different, so keep the original and the customer's preview.

## Outcome

- ✅ Impact: reader matches Excel display on 100 cases
- 🧪 Tests: 100/100
- 📁 Files: 1
- 🔁 Next prompts: Colors sheet; "No size" count
- 🧠 Reflection: test against real files found 5 gaps the review missed
