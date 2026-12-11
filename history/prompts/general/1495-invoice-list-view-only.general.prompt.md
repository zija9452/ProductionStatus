---
id: 1495
title: Invoice list shows View only
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","invoices","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
 - src/components/billing/BillingView.tsx
tests:
 - npx tsc --noEmit (pass)
 - eslint on changed files (pass)
---

## Prompt

sirf view ka button do , download ka nhi

## Response snapshot

Removed the Download button from the invoice lists (portal Invoices table + phone cards; admin Billing invoices table + phone cards). View stays; the PDF viewer it opens already has "Download PDF". Phone card grids resized (portal 1 button, admin View + Payment). "Not Invoiced Yet" price-summary Download left as is.

## Outcome

- ✅ Impact: cleaner invoice rows
- 🧪 Tests: tsc + eslint pass
- 📁 Files: 2 files
- 🔁 Next prompts: maybe same for Not Invoiced Yet list
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
