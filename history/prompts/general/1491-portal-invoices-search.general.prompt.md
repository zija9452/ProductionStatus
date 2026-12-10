---
id: 1491
title: Portal invoices search
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","invoices","search"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(portal)/portal/[tab]/page.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (pass)
---

## Prompt

C:\Users\Administrator\Pictures\s11.PNG , C:\Users\Administrator\Pictures\s12.PNG , ek me search he or me nhi dusre me bhi do

## Response snapshot

Customer portal Invoices tab now has the same search box + date chips (dropdown on phones) as Not Invoiced Yet; opens on "This month"; search by invoice no., order no. or date (09 Dec 2026); matching empty messages. Tab badge counts all invoices; Balance due card unchanged (all unpaid).

## Outcome

- Impact: both tabs work the same.
