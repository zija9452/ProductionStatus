---
id: 1489
title: Admin payment slip instead of method
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","payments","uploads"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/slip.ts
 - src/app/(staff)/app/billing/actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/billing/BillingView.tsx
 - src/components/portal/PayProof.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (pass)
---

## Prompt

admin me record payment me method ki jga image ka hi option rkho.

## Response snapshot

Admin's Record payment: Method dropdown replaced by an optional "Payment slip" (photo or PDF, same rules as the customer's: JPG/PNG/WEBP/HEIC/PDF, type + ending must match, 20 MB, customer's payments folder). Saved as a payment_proof already "received" (sent and checked by Admin) and linked to the payment rows (proofId); history says "with payment slip". Oldest-invoice-first unchanged. Slip rules moved to src/lib/billing/slip.ts, shared with the customer's form. PAY_METHODS removed.

## Outcome

- Impact: Admin keeps the slip with each payment.
