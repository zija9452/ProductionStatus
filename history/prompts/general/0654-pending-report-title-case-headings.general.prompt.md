---
id: 0654
title: Pending report Title Case headings
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "headings"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pending-excel.ts (PENDING_HEADERS)
tests:
 - pending-report.test.ts 7 passed; tsc pass
---

## Prompt

Dept Qty , is trha kro heading ko

## Response snapshot

Changed the pending report headings to Title Case like "Dept Qty": Current Dept Qty, Shortfall Dept Qty, Current Dept, Shortfall Dept, and also Order Date, Order Name and Style & Cut so they all match. The headings are shared by the PDF and both Excel sheets. The Shipment report was not changed.

## Outcome

- ✅ Impact: consistent capitalised headings
- 🧪 Tests: pass
- 📁 Files: pending-excel.ts
- 🔁 Next prompts: maybe the same for the Shipment report
- 🧠 Reflection: read "is trha" as capitalisation, not shortening, since two "Dept Qty" columns would be ambiguous

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
