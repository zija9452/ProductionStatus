---
id: 1460
title: Billing flow explained
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","explainer"]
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

nmjhe flow btao is app ka kia hoga , short me ?

## Response snapshot

Short billing flow: customer orders → price from their price list (server) → "Not invoiced yet" → Admin "+ New invoice" (orders, kit price, shipping, discount, advance; previous balance shown) → Save → PDF + history → customer sees it in portal → Record payment (oldest first) → status Unpaid/Partly paid/Paid → balance = invoices − advances − payments → (next, if agreed) Statement ledger.

## Outcome

- Impact: explanation only.
