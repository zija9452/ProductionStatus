---
id: 1494
title: Invoice whole row opens paid details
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
 - src/components/billing/PaidWhen.tsx
 - src/components/billing/BillingView.tsx
 - src/components/portal/InvoicesView.tsx
tests:
 - npx tsc --noEmit (pass)
 - eslint on changed files (pass)
---

## Prompt

surf > ye button nhi puri row group rkho

## Response snapshot

Whole invoice row (table) and whole card (phone) now open/close the payment history, not only the ">" button. Each invoice + its open details are one <tbody> group: one hover, one background, one border. Clicks on the row's own buttons/links (invoice no., View, Download, Record payment) and text selection don't toggle (rowToggle helper). Open phone card gets a brand-colour border.

## Outcome

- ✅ Impact: bigger click target; row and its details read as one block
- 🧪 Tests: tsc + eslint pass; not browser-tested
- 📁 Files: 3 files
- 🔁 Next prompts: browser check
- 🧠 Reflection: per-row tbody gives a clean group without extra wrappers

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
