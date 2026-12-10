---
id: 1439
title: Start invoice billing build
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","pdf","portal"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/queries.ts
 - src/app/(staff)/app/billing/actions.ts
 - src/app/(staff)/app/billing/page.tsx
 - src/app/(staff)/app/billing/new/page.tsx
 - src/app/api/invoice/route.ts
 - src/components/billing/BillingView.tsx
 - src/components/billing/InvoiceForm.tsx
 - src/components/billing/OpeningBalanceButton.tsx
 - src/lib/reports/invoice-pdf.ts
 - src/lib/reports/pdf-kit.ts
 - src/components/portal/InvoicesView.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/lib/domain/nav.ts
 - src/lib/domain/access.ts
 - src/lib/offline/pages.ts
 - src/sw/sw.ts
 - src/components/ui/nav-icons.ts
 - tests/unit/nav.test.ts
 - tests/unit/invoice-pdf.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (changed files, pass)
 - npx vitest run tests/unit (68 files pass; new invoice-pdf test)
---

## Prompt

start invoice

## Response snapshot

Built invoicing: Admin → Billing page (cards Not invoiced yet / Unpaid / Paid this month; tabs Invoices, Not invoiced yet, Payments; search, date chips, 50 per page; View/Download/Record payment). New invoice page laid out like a paper US invoice: date, Bill to, tick the customer's not-invoiced orders, fixed lines with kit price for paired kits, shipping, discount, advance, payment now + method, balance due, Generate invoice (opens the PDF). Customer Billing tab in Administration with Opening balance. Customer portal Invoices tab lists real invoices with status and PDF. Google-like invoice PDF at /api/invoice. Billing is online-only; access rule for billing/new.

## Outcome

- Impact: invoicing usable end to end (not tried in the browser).
- Tests: tsc, eslint, all unit tests pass; sample PDF rendered and checked.
- Files: listed above.
- Next prompts: try it in the browser; company address for the invoice; void/delete invoice.
- Reflection: kit price only applies when both paired parts are on the same invoice; a hint tells Admin to tick the other order.
