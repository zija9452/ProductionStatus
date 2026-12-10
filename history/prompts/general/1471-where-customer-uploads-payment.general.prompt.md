---
id: 1471
title: Where customer uploads payment
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","portal","explainer"]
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

great , ok now tell me , where will customer upload their paymnet record /

## Response snapshot

Short recap of the proposed design: customer portal → Invoices; "Send payment proof" on the Balance due card or "Pay" on an unpaid invoice; side panel with bank details, amount, date, method, reference, proof file, invoices; then "Payments sent" tab shows Under review / Received / Rejected; staff confirm in Billing → Payments to check. Not built yet; bank details needed. Asked to build.

## Outcome

- Impact: explanation only; awaiting go-ahead.
