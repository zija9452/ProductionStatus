---
id: 1546
title: Test order Excel not stored
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["testing","order-sheet","security"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/requests/schemas.ts
  - tests/unit/order-sheet-not-stored.test.ts
tests:
  - tests/unit/order-sheet-not-stored.test.ts (18 new)
  - vitest 895 pass; tsc; eslint
---

## Prompt

is pr trsting kro , k perfect ho rha he , is me 0.1 % chance ghlti ka nhi ho

## Response snapshot

Checked every path: only OrderWizard reads order Excel; both upload actions (customer and admin) validate with RequestUpload. Found and closed a gap: an Excel could still be sent as a design/item file, so RequestUpload now refuses spreadsheet names (.xlsx/.xls/.xlsm/.xlsb/.xltx/.csv/.ods) in every folder. Added 18 unit tests (sheets folder refused, each spreadsheet type refused in designs and items, normal design files still accepted, OrderWizard's upload function has no upload call). 895 tests, tsc, eslint pass; Cloudinary still 0 files. Staff still download the sheet as an Excel built from the saved rows. Live browser click-through not done: needs a style switched on for a customer; asked permission.

## Outcome

- Impact: Excel cannot reach storage by any upload path
- Tests: 895 pass
- Files: 2
- Next prompts: permission for browser test
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
