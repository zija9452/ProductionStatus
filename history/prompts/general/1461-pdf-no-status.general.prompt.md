---
id: 1461
title: Invoice PDF without status
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/invoice-pdf.ts
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit/invoice-pdf.test.ts (pass)
---

## Prompt

Status Unpaid ye na aye pdf me , qk ye invoice de di he k ye itna pay kro tm ,

## Response snapshot

Removed the Status row (Unpaid/Partly paid/Paid) from the invoice PDF header; it keeps Invoice number and Date of issue, and the Amount due says what to pay. Status stays on the screens (Billing lists, customer portal).

## Outcome

- Impact: PDF reads as a bill, not a tracker.
