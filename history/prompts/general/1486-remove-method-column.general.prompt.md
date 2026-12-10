---
id: 1486
title: Remove method column
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","payments","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/BillingView.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Method remove this ? in billing adfmin payment tab col

## Response snapshot

Removed the Method column (and the note under it) from Admin → Billing → Payments; the table is Date, Invoice, Customer, Amount; search hint no longer mentions method. Record payment's Method field and saved data unchanged.

## Outcome

- Impact: simpler Payments list.
