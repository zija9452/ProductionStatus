---
id: 0250
title: Remove product cover picture
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup-wizard","admin","catalog","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
 - src/components/admin/CategoriesAdmin.tsx
tests:
 - npx vitest run (322 passed), tsc, eslint
---

## Prompt

mockup me category k bd jo product ati hen , un me customer k pas wo cover pic na aye, pic ka box remove krdo

or product me cover photo bhi

## Response snapshot

Customer mockup wizard product tiles: picture box removed (name, styles count, + only). Admin product form: "Cover picture" field removed. Server/schema cover support left (unused, cover undefined = no change).

## Outcome

- ✅ Impact: tiles text-only; no cover upload in Admin
- 🧪 Tests: 322 passed
- 📁 Files: 2
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: smallest diff, DB/kind untouched
