---
id: 1476
title: Two tabs no payments tab
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","invoices","payments","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

no ye dropdown nhi , ye tabs hi 2 krne hen mjhe , revert kro pehle , then invoices me view me hm paid kren to ek or pdf aye ga system ki trf se paid ? ya zruri nhi he payment k  proof customer ko dikhane ki , ? nhi ? kia krna chahiye he , sirf sttaus update kr den ge payment wala tab nhi chhaiye he na

## Response snapshot

Reverted the dropdown to tabs, now two: Invoices and Not Invoiced Yet; removed the Payments sent tab. The latest slip's state (Under review / Not received + reason) shows on the Balance due card under "Send payment slip" until it is received. Advised: no separate "paid" PDF needed for B2B bank transfers; the status updates by itself and the same invoice PDF already shows payments and the amount due; offered a "PAID" stamp on fully paid invoices.

## Outcome

- Impact: simpler portal; awaiting choice on PAID stamp.
