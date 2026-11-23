---
id: 0347
title: Transfer list columns, real categories
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["transfer","list","categories","products"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx vitest run tests/unit (431 passed)
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

C:\Users\Administrator\Pictures\1111.PNG , C:\Users\Administrator\Pictures\22222222222.PNG or row me bhi yhi hen ?
wesa kr do
(interrupt) categories me categories hi ani chhaiye hen meri wali ,

## Response snapshot

Transfer list = TRANSFER_COLUMNS: Print date, Order #, Priority, Deadline, Order type, Order name, Customer, Quantity,
Fabric, Categories, Products, Style & Cut (list rows got neededBy, fabrics, groups). Everyone's lists: "Categories"
now shows the Admin categories, new "Products" column the articles. Found order lines have no article id: category
now comes via the mockup article (source) in lists and the panel; verified on the DB (Jersey → BasketBall).

## Follow-up prompt

order type ko wese hi kr do na mera wala wo acha tha , ye simple lg rha he or side bar me bhi

## Follow-up response

Transfer's Order type (list column and panel) uses the TypeTag badges again (NEW ORDER / ADD-ON, TEST PRINT).
