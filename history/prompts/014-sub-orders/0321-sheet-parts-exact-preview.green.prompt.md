---
id: 0321
title: Sheet parts exact preview
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-sheet","excel-reader","preview","bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/sheet.ts
 - src/lib/requests/schemas.ts
 - src/components/requests/OrderWizard.tsx
 - tests/unit/sheet.test.ts
tests:
 - npx vitest run tests/unit (429 passed; 2 new in sheet.test.ts)
 - npx tsc --noEmit (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye order sheet thi , C:\Users\Administrator\Pictures\333333333.PNG preview ne ye bna di , exact q nhi ayi he ?? whi same heading ati na , jese thi , ot baki sb bhi, ye kia kr dia he

## Response snapshot

Cause: the sheet has two parts (JERSEY, 1/4 ZIP JERSEY), each a title row + NAME/NUMBER/SIZE heading. The reader took
the second title and heading as player rows (wrong pieces: sizes "1/4 ZIP JERSEY", "SIZE") and dropped the top title.
Fix: parseSheetRows marks repeated heading rows and the part title above them (all filled cells same text, next filled
row is the heading) as non-data; exact gets `top` and `sections`; SheetPreview shows them as in the file (title row,
red heading row), numbering only players. Open question to owner: two articles in one sheet.
