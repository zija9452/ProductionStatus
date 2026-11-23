---
id: 0428
title: GSM input after paper size
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing", "paper", "admin", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/ProductionAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

paper size dalun then gsm ki input open ho

## Response snapshot

In the paper size form the GSM section shows only once the Paper size has text (editing a saved size shows it at once, since its size is filled).

## Outcome

- ✅ Impact: size first, then its GSM
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/admin/ProductionAdmin.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: clearing the size hides the GSM box but keeps the GSM already added

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
