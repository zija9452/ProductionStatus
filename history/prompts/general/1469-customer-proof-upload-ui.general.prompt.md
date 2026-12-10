---
id: 1469
title: Customer proof upload UI
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","portal","ui-design"]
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

yhn tk flow thk he meri app ka , mjhe btao customer pay kre ga to upload kahn kre ga ? ab ? is ki ui bets ? kese ho ?

## Response snapshot

Proposed portal UI: Invoices page gets a "Send payment proof" button on the Balance due card and a "Pay" action on each unpaid invoice (pre-ticks it). Opens a side panel (full screen on phone) with: How to pay (company bank details, read-only), Amount sent, Date paid, Method, Reference no., Proof upload (drag/drop or camera, PDF/JPG/PNG), Which invoices (default oldest first, or tick), Send. A "Payments sent" tab lists each with status chips Under review / Received / Rejected (reason). Balance changes only after J&S confirms. Bank details are not in the app yet (needed, like company address). Asked to build.

## Outcome

- Impact: design only; awaiting go-ahead.
