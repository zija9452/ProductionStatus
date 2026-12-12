---
id: 1559
title: Neon/Fluorescent name and Color Type column
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["all-orders","color-type","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order.ts
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
 - src/components/work/Shipments.tsx
 - src/app/(staff)/app/artwork-actions.ts
 - src/components/requests/OrderWizard.tsx
 - src/components/work/MasterOrderForm.tsx
tests:
 - tsc --noEmit (pass)
 - eslint on changed files (pass)
 - vitest: 75 files, 928 tests passed
---

## Prompt

Neon/Fluorescent ye rkho neon ka nam , or is ka bhi col bnao

(mid-turn) or mockup me hm dety nhi ye to _ ho

## Response snapshot

The label for "neon" is now "Neon/Fluorescent" everywhere: colorLabel, order form and master order dropdowns, and the fabric text in lists, shipments and artwork. The stored value stays "neon", so old orders need no change. All Orders has a new "Color Type" column after Fabrics (Normal / Neon/Fluorescent; both if the articles differ), and its Fabrics column now shows the fabric alone. Mockup rows show "–".

## Outcome

- Impact: Color Type visible per order in All Orders
- Tests: tsc, eslint, vitest all pass
- Files: 7 source files
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
