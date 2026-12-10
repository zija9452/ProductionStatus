---
id: 1483
title: Amount loads instantly
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","payments","performance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/portal/InvoicesView.tsx
 - src/components/portal/PayProof.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

amount thori der bd load ho rhi he field me q >?]

## Response snapshot

Cause: the payment slip form asked the server for what's owed (myDue) only after it opened. Now the Invoices page loads dueByCurrency with the page and passes it down; the form opens with the amount (and currency) already filled. Removed the myDue action and the loading state.

## Outcome

- Impact: amount shows immediately.
