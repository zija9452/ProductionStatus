---
id: 1451
title: Order prices server only check
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security","pricing","orders","invoicing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - tests/unit/order-price-safety.test.ts
tests:
 - npx vitest run tests/unit/order-price-safety.test.ts (pass)
---

## Prompt

customer jb order create krta he to server se aty hen price , ye na ho k customer 1 $ ka bill bna de client se

## Response snapshot

Checked: OrderSubmit (src/lib/requests/schemas.ts) has no price field; zod drops unknown keys. createOrder calls estimateOrder on the server, which reads the customer's price list (src/lib/requests/create-order.ts:103) and saves the estimate (line 189). Only the server writes order_estimate; createInvoice rebuilds lines from the saved estimate, never from the screen. Customer controls only what they order (product, style, fabric, sizes); an unknown fabric/style gives "Price on request", never a low price. Added a test proving browser-added prices are dropped.

## Outcome

- Impact: confirmed safe; regression test added.
- Tests: new test passes.
