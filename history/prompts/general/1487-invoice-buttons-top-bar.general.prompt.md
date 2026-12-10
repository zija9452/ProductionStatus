---
id: 1487
title: Invoice buttons in top bar
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","ui","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/BillingView.tsx
 - src/components/billing/InvoiceForm.tsx
 - src/components/ui/DataTable.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Cancel
Save admin invoice me cancel save fix na hon bottom or

(answer: Top bar, next to ✕)

## Response snapshot

Moved the New invoice panel's Cancel / Save from the fixed bottom bar into the panel's top bar slot (titleExtra), like Administration's forms; normal-size buttons. Removed the DetailPanel `footer` option added earlier (no longer used).

## Outcome

- Impact: no fixed bottom bar; buttons always in the header.
