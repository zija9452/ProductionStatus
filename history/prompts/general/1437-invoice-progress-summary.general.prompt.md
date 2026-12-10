---
id: 1437
title: Invoice progress summary
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","status"]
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

what we had done of invoice section , and what we have left?explain in short ?

## Response snapshot

Done (~30%): invoice domain logic (src/lib/domain/invoice.ts: INV-00001 codes, statuses, 30-day due, draft lines with kit prices, opening line), DB tables invoice / invoice_line / payment + code sequence (migration 0126, applied), order_estimate.invoice_id link, unit tests.
Left: 1) server actions (create invoice, record payment, opening balance); 2) Admin Billing page; 3) Customer Billing tab in Administration; 4) Customer portal Invoices tab with PDF. Resume with "start invoice".

## Outcome

- Impact: status answer only; no code changes.
- Tests: none
- Files: none
- Next prompts: "start invoice"
- Reflection: memory note matched the files on disk; no actions had been started yet.
