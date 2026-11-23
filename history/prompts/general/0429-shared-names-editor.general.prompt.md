---
id: 0429
title: Shared names editor for GSM
stage: refactor
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["admin", "ui", "consistency", "paper"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/components/admin/ProductionAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

add ka code is trha nhi he , dekho kahi or bhi use hua he parts me , wesa hi rkho ,

## Response snapshot

Moved the style form's PatternsEditor into CatalogForms as a shared NamesEditor (label, what, placeholder, hint, max): numbered list with ✕, input + "+ Add", Enter adds, duplicates refused with a message. Styles' Patterns and the paper size form's GSM both use it now (GSM shows after the size is written). Removed the paper form's own chip/add code.

## Outcome

- ✅ Impact: one "add" look and code for patterns and GSM
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: CatalogForms.tsx, StylesAdmin.tsx, ProductionAdmin.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: Patterns look/behaviour unchanged (same markup, same placeholder)

## Evaluation notes (flywheel)

- Failure modes observed: first GSM UI didn't reuse the existing pattern
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
