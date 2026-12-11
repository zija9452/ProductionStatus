---
id: 1496
title: Invoice lists fill screen height
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","invoices","ui","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/fill-screen.ts
 - src/components/portal/InvoicesView.tsx
 - src/components/billing/BillingView.tsx
tests:
 - npx tsc --noEmit (pass)
 - eslint on changed files (pass)
---

## Prompt

list ko page ki puri height do ? neeche se end tk na

## Response snapshot

Moved the portal's fill() into shared src/components/ui/fill-screen.ts (fillScreen). Admin Billing: the list area under the search now reaches the screen's bottom and scrolls inside (computers ≥1100px; phones/tablets unchanged). In both portal and admin, the table box grows to the bottom (flex-[1_0_auto]) instead of stopping after the last row; it never shrinks, so the list area scrolls and more rows still load at the end.

## Outcome

- ✅ Impact: lists use the full page height on computers
- 🧪 Tests: tsc + eslint pass; not browser-tested
- 📁 Files: 3 files
- 🔁 Next prompts: browser check; maybe sticky table header
- 🧠 Reflection: request was short; applied to both invoice pages

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
