---
id: 1542
title: Customer picker searchable dropdown
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui","size-specs"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/admin/CustomerPicker.tsx
tests:
  - tsc, eslint
---

## Prompt

Customer Size Specs is me bhi ek dropdown he customer ka , wo bhi search plus dropdown bna do

## Response snapshot

Replaced the plain customer select on Product → Customer Size Specs with the existing type-to-search dropdown (SelectOrCreate, search only). Picking a customer still opens their styles. Not browser-tested.

## Outcome

- Impact: faster customer pick
- Tests: tsc, eslint pass
- Files: 1
- Next prompts: none
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
