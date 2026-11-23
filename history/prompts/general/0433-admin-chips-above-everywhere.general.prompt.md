---
id: 0433
title: Admin lists chips above everywhere
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["admin", "ui", "consistency"]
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
 - npx eslint src/components/admin (pass)
---

## Prompt

isi trha ho sb jga , kis trha ye purana wala method he ?

## Response snapshot

Explained the old layout ("+ New" first, before the chips, owner 2026-10-27). AdminList's `chipsAbove` now defaults to true, so every Admin list with filter chips shows the chips on top and "+ New" + search under them. Lists with the Search button (Products, Styles) or without chips are unchanged; staff work lists use their own toolbar and were not touched.

## Outcome

- ✅ Impact: one toolbar layout across Admin lists
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: AdminList.tsx, ProductionAdmin.tsx
- 🔁 Next prompts: maybe per-chip "+ …" labels on other lists
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
