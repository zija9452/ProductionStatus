---
id: 1473
title: Full height card and payment slip
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","invoices","layout","wording"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
 - src/components/portal/PayProof.tsx
 - src/components/billing/ProofCheck.tsx
 - src/components/billing/BillingView.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(staff)/app/billing/actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

ye card screen height ka kr do ? desktop pr mbl pr itna hi he , or invoices scroll kren gi ye card to nhi na ?

(mid-turn) Proof payment slip lkeh do , direct proof weird lg rha he'

## Response snapshot

Portal Invoices (computers ≥1100px): the two-column area is sized to the rest of the screen (measured from where it starts, kept on resize); the Balance due / Not Invoiced Yet card fills that height (note at its bottom) and stays; only the list beside it scrolls (loads more as before). Phones/tablets unchanged. Renamed every visible "proof" to "payment slip" (Send payment slip, Payment slip field/link, Open payment slip, messages, history line).

## Outcome

- Impact: steadier desktop layout; plainer wording.
- Tests: tsc, eslint pass; not checked in the browser.
