---
id: 1441
title: Invoice form shipment style
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form","side-panel"]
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

jis trha hm shipment me data dete hen cols bna kr , wo krna he side bar me , pura format load nhi krna he inv bnaty wakt

## Response snapshot

Rewrote the New invoice side-panel form like the Shipment form: Customer (search list, locked once orders are ticked), Invoice no. (given when saved), Date, Currency (only if two), a table of the customer's not-invoiced orders with tick boxes, a compact Invoice lines table (kit price marked), Shipping/Discount and Advance/Payment two per row, Paid by (when payment), Note, a small totals box (Subtotal, Total, Advance + payment, Balance due), Cancel/Save. The paper-invoice look is only in the PDF.

## Outcome

- Impact: simpler data entry in the panel; logic unchanged.
- Tests: tsc and eslint pass.
- Next prompts: try it in the browser.
- Reflection: reused SelectOrCreate and the Shipment table classes so both forms look alike.
