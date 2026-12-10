---
id: 1475
title: Invoices show dropdown
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","invoices","ux"]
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

C:\Users\Administrator\Pictures\Capture.PNG ye invoice me 3 tabs ho gye hen , samjh nhia  rha he k kon sa py krna he or kon sa nhi , ye to confusing he , next tab ki jga usi tab me dropdown de do na , jese google krta he ? google invoice me nhi ??

## Response snapshot

Replaced the portal's three tabs (Invoices / Payments sent / Not Invoiced Yet) with one "Show" dropdown (Invoices (n), Payments sent (n under review), Orders not invoiced yet (n)) and a one-line note per choice: invoices = "Bills from us. These are the ones to pay."; payments = slips sent and whether received; not invoiced = "Nothing to pay for these yet." Invoices is the default. Panels now role=region.

## Outcome

- Impact: clear which list is to pay.
- Tests: tsc, eslint pass; not checked in the browser.
