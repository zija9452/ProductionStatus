---
id: 1474
title: Remove pay button from invoices
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","invoices","payments"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

remove pay button from inv

## Response snapshot

Removed the "Pay" button from each invoice (phone cards and the table) in the customer portal. Invoices keep View and Download; payment slips are sent only from the Balance due card's "Send payment slip" (applied oldest first).

## Outcome

- Impact: one clear place to send a payment.
