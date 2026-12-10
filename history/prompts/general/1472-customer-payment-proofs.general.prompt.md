---
id: 1472
title: Customer payment proofs
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","portal","proofs","security"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/billing.ts
 - drizzle/0129_payment_proof.sql
 - drizzle/0130_payment_proof_optional.sql
 - src/lib/billing/apply.ts
 - src/lib/billing/queries.ts
 - src/app/(staff)/app/billing/actions.ts
 - src/app/(staff)/app/billing/page.tsx
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/api/payment-proof/route.ts
 - src/components/portal/PayProof.tsx
 - src/components/portal/InvoicesView.tsx
 - src/components/billing/ProofCheck.tsx
 - src/components/billing/BillingView.tsx
 - src/components/billing/amount.ts
 - src/lib/requests/lists.ts
 - src/lib/requests/page-counts.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (69 files, 863 tests pass)
---

## Prompt

now, Customers already have payment bank details , so does not need it now. We need just customer's payment proofs or record

(mid-turn) kia ye complex ho jaye ga user k liye ,aesa bnan k user ko easy lge , ui

(mid-turn) We put it on your oldest invoices first. Your balance updates once we see the money in our bank. money is received ? will received

(mid-turn) koi milenious file dal di idhr customer ne to ? aesi image or pdf ya kch or ?

## Response snapshot

Built payment proofs end to end. Customer: Send payment proof (Balance due card) or Pay (per invoice) → simple dialog: amount (prefilled), date, proof file, optional reference; note "Your balance updates once we receive the payment."; Payments sent tab with Under review / Received / Not received + reason. Admin: Billing "To check" tab with count (also sidebar count), Check panel showing the proof (image inline, PDF opens), customer details, amount received (editable for bank fees) + date, Confirm received or Not received with reason. Confirm uses shared applyPayment (named invoices first, then oldest), records reference + proof link, history lines, signals the customer. Security: only JPG/PNG/WEBP/HEIC/PDF (type and file ending must match, no SVG), 20 MB, files under the customer's own folder, opened via a checked route that redirects to the storage site (never inside the app), customers can only open their own.

## Outcome

- Impact: customers report payments with proof; Admin confirms; balances update by themselves.
- Tests: all pass; not tried in the browser.
- Next prompts: browser test; customer credit for overpayment.
