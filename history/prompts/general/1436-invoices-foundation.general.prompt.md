---
id: 1436
title: Invoices foundation and opening balance
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing", "invoices", "payments", "database"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/invoice.ts
 - src/lib/db/schema/billing.ts
 - drizzle/0126_invoices.sql
 - tests/unit/invoice.test.ts
tests:
 - tests/unit/invoice.test.ts (5); all unit tests 859
---

## Prompt

(answers) invoice lines editable; due date default 30 days editable; one currency per invoice; part payments.
yes enable rkhna he partial payemnt ka , lekin is me hmy customer pr kitna balance hen , opening balance dalna pry ga or real world me kis trha hota he ?

## Response

Explained opening balance (entered once per customer as of a date; balance = opening + invoices − payments; negative = advance credit) and planned it as an invoice with one "opening" line so payments work the same. Built: invoice rules (codes INV-00001, totals, status Paid/Partly paid/Overdue/Unpaid, 30-day due, draftLines: sizes grouped by price, paired kits at kit price per size incl. Oversize, leftovers single, rush, unpriced at 0, one currency), tables invoice / invoice_line / payment + invoice_code_seq, order_estimate.invoice_id FK (migration 0126 applied), 5 unit tests.

## Outcome

- ✅ Impact: billing foundation ready
- 🧪 Tests: 859 unit tests pass
- 📁 Files: listed; not committed
- 🔁 Next prompts: server actions (create invoice, payments, opening balance), Billing page, customer Billing tab, portal Invoices
- 🧠 Reflection: none

kitna kr lia he, short me? / ok save in a pending list, i will do it tomorrow, when i will say start invoice

Response: ~30% done; saved the pending steps to memory (invoicing-pending.md), to resume on "start invoice".
