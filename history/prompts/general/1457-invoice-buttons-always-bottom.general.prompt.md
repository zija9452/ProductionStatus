---
id: 1457
title: Invoice buttons always at bottom
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/billing (pass)
---

## Prompt

Cancel
Save jb kch bhi nhi hota select ye dono uper a jaty hen

## Response snapshot

The form now fills the panel's height (flex-1) and the Cancel/Save bar is pushed down (mt-auto), so it sits at the panel's bottom when the form is short and stays stuck there (sticky) when it is long.

## Outcome

- Impact: buttons always at the bottom.
- Tests: tsc, eslint pass; not checked in the browser.
