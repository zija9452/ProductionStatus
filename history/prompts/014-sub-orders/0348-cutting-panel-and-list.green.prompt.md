---
id: 0348
title: Cutting panel and list
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["cutting","production","panel","list"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

(Order # / Transfered Date / Customers / Order Type / Order Name / Priority / Deadline / Quantity / Fabrics / Categories
/ Products / Style & Cut) same cutting side bar ir usi trha mockup dena he , or history remove krna he ,
(mid-turn) d3.PNG d4.PNG or ye bhi'
(mid-turn) in sb ka db me record hen na ?

## Response snapshot

TransferFields → StageFields(stage): Cutting gets Order #, Transfer date (latest "Transfer completed"), Customer, Order
type, … Style & Cut; ApprovedMockup; no print files, test prints, customer files or history (lean includes cutting).
Cutting list = CUTTING_COLUMNS: Transfer date, Order #, Priority, Deadline, Order type, Order name, QTY, Customer,
Fabric, Categories, Products, Style & Cut, Designers, Machines (list rows got transferredAt, machine). WorkList prop
`transfer` → `stage`. Confirmed every field comes from the database.
