---
id: 1467
title: Customer pay flow design
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","portal","design"]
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

ab mjhe btao k me app me kia bnaun apni ?? wo customer pay kese kre ga ?

Balance due
$948.00
1 invoice to pay
ⓘ
Open an invoice to see what it covers and what is paid.

 is section me pay ka button ?? or attached kr de proof ? or system pas aye wo or system staff khud paid waghera kre ga na status update ?

## Response snapshot

Proposed design: customer pays outside the app (bank/wire), then in the portal's Balance due card presses "Send payment proof": amount, date, method, reference no., proof file, optional invoices (default: J&S applies oldest first). It shows as "Under review"; balance does not change. Admin gets a bell + "Payments to check" tab, opens the side panel (proof, customer's details, invoices prefilled), enters the amount that actually reached the bank, Confirm → payments recorded, statuses update by themselves, customer notified; or Reject with reason. Admin can also Receive payment directly. Customer can never mark paid. Plus Statement. Asked to build.

## Outcome

- Impact: design only; awaiting go-ahead.
