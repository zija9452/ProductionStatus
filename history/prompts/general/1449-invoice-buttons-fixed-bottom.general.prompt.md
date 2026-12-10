---
id: 1449
title: Invoice buttons fixed at bottom
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form","sticky"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/InvoiceForm.tsx
 - src/components/ui/DataTable.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing + DataTable, pass)
---

## Prompt

Cancel
Save ye bottom pr fxed hen ?

to kro

## Response snapshot

Answered: not fixed; offered bottom-fixed (recommended) or top bar. User said do it: Cancel/Save bar is now sticky at the panel's bottom (white bar with a top line, full panel width). DetailPanel got a --sticky-bottom variable (-2.5rem normal, -2rem expanded) matching its bottom padding, like the existing --sticky-top.

## Outcome

- Impact: buttons always in reach.
- Tests: tsc, eslint pass; not checked in the browser.
- Next prompts: browser check of the panel.
