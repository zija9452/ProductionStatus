---
id: 1440
title: Invoice side panel and history
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","side-panel","history"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/BillingView.tsx
 - src/components/billing/InvoiceForm.tsx
 - src/components/billing/InvoiceDetails.tsx
 - src/app/(staff)/app/billing/actions.ts
 - src/app/(staff)/app/billing/page.tsx
 - src/app/(staff)/app/billing/new/page.tsx (deleted)
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/lib/billing/queries.ts
 - src/lib/domain/access.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (changed files, pass)
 - npx vitest run tests/unit (68 files, 860 tests pass)
---

## Prompt

invoice ki deatils k liye side bar open ho , whn details den , phr jb saved kren to iview me pdf open ho jayen , or history to bnti rhe gi na k ye invoice bn gyi hen

(mid-turn) why in histoty ? is it best practice??

## Response snapshot

"+ New invoice" (and "Invoice" on a not-invoiced order) now opens the form in a wide side panel on Billing; Generate closes it, opens the PDF viewer and refreshes the list. Clicking an invoice opens a side panel with Bill to, lines, totals, payments, note, and History. History is written to admin_log (entity "invoice"): created (total + orders), advance, each payment (with method), opening balance. Removed the /app/billing/new page. Explained that an activity log on invoices is standard practice (QuickBooks, Xero, Stripe): audit trail, tracing mistakes, issued invoices not silently changed.

## Outcome

- Impact: invoice create/view flows in side panels; audit history per invoice.
- Tests: tsc, eslint, unit tests pass.
- Next prompts: try Billing in the browser; company address on the invoice; void/delete.
- Reflection: history uses the existing admin_log + History component, no new table.
