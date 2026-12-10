---
id: 1466
title: B2B payment flow research
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","research","accounts-receivable"]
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

mjhe nhi a rha he samjh ye b2b company he , client business hoty hen , may be possible k wo 3-4 invoice k sath pay kren , ya phr ek hi inv k partial kr de , to ?? inv to chlti rhen gi ruken gi nhi production order, na hi ye monthly koi fixed hon gi to is me flow kia hona hhaiye he , no hallucinaation real world me kis trha hota he is trha ki company and situation me ? or mjhe kia krna chahiye he ?

## Response snapshot

Researched (QuickBooks help/community, Oracle/Infor/Bill.com cash application, Intacct/SAP/Trimble statements). Real-world B2B: invoices stand alone and keep coming; a payment is received per customer and "applied" to invoices (cash application), by the customer's remittance advice when given, else typically oldest first; partial leaves the invoice open; leftover stays as unapplied credit; a Statement of account (opening + invoices − payments = balance) shows the running balance. App has partial + oldest-first + computed balance; gaps: customer-level Receive payment with per-invoice allocation, unapplied credit, reference/proof, Statement. Recommended building Receive payment (customer level) + Statement; asked to proceed.

## Outcome

- Impact: grounded explanation; awaiting go-ahead.
