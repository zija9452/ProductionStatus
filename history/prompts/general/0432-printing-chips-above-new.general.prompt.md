---
id: 0432
title: Printing list chips above new button
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["admin", "printing", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/AdminList.tsx
 - src/components/admin/ProductionAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

uper chips ayen , then koi chip open kren to entry button aye

## Response snapshot

AdminList gets `chipsAbove` (chips on their own line on top, "+ New" and search under them) and `newLabel` may be a function of the open chip. Printing / Transfer lists use both: the button reads "+ Ink brand", "+ Paper brand", "+ Paper size" (Transfer: its list's name) for the chip open. Other Admin lists unchanged ("+ New" before the chips).

## Outcome

- ✅ Impact: chips first, then the add button for that chip
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: AdminList.tsx, ProductionAdmin.tsx
- 🔁 Next prompts: maybe the same layout for other Admin lists
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
