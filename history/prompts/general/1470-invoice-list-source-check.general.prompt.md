---
id: 1470
title: Invoice list source check
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

You were right. If I shows pending orders in invoice list so the order which is dispatched never show in a list , and there invoice will not be made >? but wait a second we are not using pending order list , we are using order summary list w. Right ??

## Response snapshot

Confirmed from src/lib/billing/queries.ts (notInvoicedPage, billablePage): the list comes from order_estimate (each order's price summary) filtered only by invoice_id is null (and customer/currency). Order stage is not checked, so pending, in-production and dispatched orders all show until invoiced. Nothing gets lost.

## Outcome

- Impact: explanation only.
