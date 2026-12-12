---
id: 1631
title: Invoice sample orders loading fix
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","invoice","bug"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/billing/actions.ts
 - src/lib/domain/invoice.ts
 - src/components/billing/InvoiceForm.tsx
 - src/components/billing/BillingView.tsx
 - src/app/api/price-summary/route.ts
tests:
 - none
---

## Prompt

Lines    Order    Date    Pcs    Amount    Clear all

SR-00001-1    12 Dec 2026
1 not priced
1    –    ✕
Loading lines…

SR-00001-2    12 Dec 2026
1 not priced
1    –    ✕
Loading lines…

 to ye loading pr q lg gya he , nhi he price to bol de , ye to waiting pr lg gya

## Response snapshot

The billable list showed sample parts (SR-n-k) but invoiceDraft / createInvoice only accepted OR-n, so the server answered null and the form showed "Loading lines…" for ever. Now OR-n or SR-n-k are accepted (draft, create, price summary PDF, Billing's open), invoice line parsing knows SR-; a failed load says "Couldn't load the lines. Untick it and tick it again." With no price the form now shows the usual "SR-00001-1 has articles with no price, so it can't be invoiced yet" and Save stays off.

## Outcome

- Impact: sample orders can be invoiced; no endless loading
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: what to do with unpriced articles (price first or type amount); editable subtotal
- Reflection: a list and its follow-up action must accept the same codes

## Evaluation notes (flywheel)

- Failure modes observed: null answer shown as loading
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
