---
id: 1493
title: Invoice row expand shows paid when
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
 - src/lib/billing/queries.ts
 - src/components/billing/PaidWhen.tsx
 - src/components/billing/BillingView.tsx
 - src/components/portal/InvoicesView.tsx
 - tests/unit/invoice-pdf.test.ts
tests:
 - npx tsc --noEmit (pass)
 - eslint on changed files (pass)
 - vitest tests/unit/invoice-pdf.test.ts (pass)
---

## Prompt

hr inv me > yun ho , is pr click kren to a jaye ge inv ye tb pay hui thi tb hui th na hui ho to nahi hui pay a jaye

(mid-turn follow-up) ui to advanced or achi kro ,inv-00001 ek hi line me aye

## Response snapshot

InvoiceRow now carries paidOn (each payment's date + amount, from one json_agg subquery in the list query). New PaidWhen.tsx: ">" toggle (rotates when open) and a "Payment history" card — timeline of advance + each payment with date, progress bar (% paid), "Still due"/"Fully paid"; red "Not paid yet" card when nothing received. Added to customer portal Invoices list and admin Billing invoices list (table + phone cards). Invoice numbers set to whitespace-nowrap so INV-00001 stays on one line.

## Outcome

- ✅ Impact: every invoice row can be opened to see when it was paid, or that it is not paid
- 🧪 Tests: tsc, eslint, invoice-pdf unit test pass; not browser-tested
- 📁 Files: 5 files
- 🔁 Next prompts: check in browser at phone width
- 🧠 Reflection: did it in both portal and admin lists since "hr inv" was unclear

## Evaluation notes (flywheel)

- Failure modes observed: state name clash (shown) in BillingView, renamed
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
