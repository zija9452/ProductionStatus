---
id: 1465
title: Payment proof real world
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","explainer"]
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

order pay kre ga to proof kia dale ga , or kitna pay kr dia pta kese chle ga ? ye step kese hota he real world me ?

## Response snapshot

Explained the real-world flow: customer pays by bank transfer/wire (or PayPal/Payoneer/Wise), sends proof (transfer slip, SWIFT/MT103 copy, screenshot with transaction ID); the amount is known only when it reaches the company's bank (fees may cut it); Admin checks the bank statement and records the amount actually received. Proposed: Record payment gets Reference no. + proof file; customer portal gets "I've paid" (amount, date, reference, proof upload) → Admin sees "Payment to check" → Confirm (records it) or Reject. Asked which to build.

## Outcome

- Impact: explanation only; awaiting choice.
