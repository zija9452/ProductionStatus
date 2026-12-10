---
id: 1447
title: Invoice lines inside order rows
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form","collapse"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/billing (pass)
---

## Prompt

Order    Date    Pcs    Amount    Clear all
OR-00001    Dec 9, 2026    32    $442.00    ✕
OR-00002    Dec 9, 2026    32    $512.00    ✕
Invoice lines
Description    Qty    Price    Amount
Kit · Jersey + Shorts (OR-00002-1 + OR-00002-2) · L, XLKit price    3    $30.00    $90.00
Kit · Jersey + Shorts (OR-00002-1 + OR-00002-2) · 2XLKit price    2    $32.00    $64.00
Kit · Jersey + Shorts (OR-00002-1 + OR-00002-2) · 3XLKit price    1    $34.00    $34.00
OR-00001-1 · Baseball · Jersey · Round Neck · Polyzone 160 GSM · S, M, L, XL    16    $13.00    $208.00
OR-00001-1 · Baseball · Jersey · Round Neck · Polyzone 160 GSM · 2XL    2    $15.00    $30.00
OR-00001-1 · Baseball · Jersey · Round Neck · Polyzone 160 GSM · 3XL    1    $17.00    $17.00
OR-00001-2 · Baseball · Shorts · Without Pocket Shorts · Fleece 200 GSM · Y-L, W-XL, XL, L    6    $13.00    $78.00
OR-00001-2 · Baseball · Shorts · Without Pocket Shorts · Fleece 200 GSM · 2XL    5    $15.00    $75.00
OR-00001-2 · Baseball · Shorts · Without Pocket Shorts · Fleece 200 GSM · 3XL    2    $17.00    $34.00
OR-00002-1 · Basketball · Jersey · Round Neck · Fleece 200 GSM · S, M, L    13    $16.00    $208.00
OR-00002-2 · Basketball · Shorts · Without Pocket Shorts · Fleece 200 GSM · Y-L, W-XL, XL    3    $15.00    $45.00
OR-00002-2 · Basketball · Shorts · Without Pocket Shorts · Fleece 200 GSM · 2XL    3    $16.00    $48.00
OR-00002-2 · Basketball · Shorts · Without Pocket Shorts · Fleece 200 GSM · 3XL    1    $17.00    $17.00

 order me hi description aye by default close ho V krne pr show ho jaye ?

## Response snapshot

Removed the separate "Invoice lines" table. Each selected order row now has a ▾ arrow (and the row is clickable) that opens that order's lines underneath (description, qty × price, amount, "Kit price" tag); closed by default. A kit of two orders shows under the first; the other says "Billed in a kit with another order". The order's Amount now shows the invoiced amount (kit prices applied) once lines load.

## Outcome

- Impact: shorter panel; details on demand.
- Tests: tsc, eslint pass.
- Next prompts: browser test.
- Reflection: OR-00002 shows $512 as estimated but less as invoiced because of kit prices; showing the invoiced amount makes the row match the total.
