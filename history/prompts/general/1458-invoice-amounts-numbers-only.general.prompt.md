---
id: 1458
title: Invoice amounts numbers only
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form","validation"]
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

Shipping ($) (Optional)
12hijh
Discount ($) (Optional)
12hjgh
Advance ($) (Optional)
kjiojhughhhhhhhhhhhhhhhhhhhh

 letetrs allow na ho , sirf nmb hon , or subtotal field aye order k bd disabe , then shipping , then discount , advance , last me bs total aye disable , ye xtra na aye

## Response snapshot

Shipping, Discount and Advance now drop anything but numbers as typed (dollars: one dot, 2 decimals; rupees: whole numbers). After the orders the fields are, one under another: Subtotal (locked), Shipping, Discount, Advance, Total (locked = subtotal + shipping − discount − advance). The extra totals box is removed; a red line shows if discount + advance are more than the subtotal + shipping.

## Outcome

- Impact: no letters in amounts; simple field order.
- Tests: tsc, eslint pass.

## Follow-up prompt

subtotal val , and total val grey , view me pta chle k disable he

## Follow-up response

Subtotal and Total boxes now have a grey background and grey text with a not-allowed cursor (LOCKED class), so they read as locked; Total stays bold, red when below zero.
