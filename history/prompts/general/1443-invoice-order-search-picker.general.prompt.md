---
id: 1443
title: Invoice order search picker
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form","search"]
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

order not invoice yet , ye all orders hon ge , or search bar do na , select kr sken us me se , jese shipment ya report me dia gya he

(mid-turn) Add all (2) , remove this

## Response snapshot

Replaced the order tick list with a search list (SelectOrCreate, like Shipment/Reports) of the customer's not-invoiced orders ("OR-00001 · date · pcs · amount"); a picked order moves into a "Selected orders" table with ✕ to remove and "Clear all"; the search offers only orders not added yet. Removed "Add all" as asked.

## Outcome

- Impact: works with many orders; each order picked on purpose.
- Tests: tsc, eslint pass.
- Next prompts: browser test.
- Reflection: reused SelectOrCreate so it matches the other pickers.
