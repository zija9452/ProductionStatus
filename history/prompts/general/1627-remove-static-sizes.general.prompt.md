---
id: 1627
title: Remove static size list
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sizes","order","sample"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/sheet.ts
 - src/components/requests/SheetForm.tsx
 - src/components/requests/OrderWizard.tsx
 - src/app/(staff)/app/new-order/page.tsx
 - src/app/(portal)/portal/[tab]/new/page.tsx
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
 - tests/unit/sheet.test.ts
tests:
 - tests/unit/sheet.test.ts
---

## Prompt

ye size kahn se agye ? static hen to remove kr do , or sizes tab me nendale nhi the

(mid-turn) delete kr do static ko

## Response snapshot

The Size box suggestions came from a fixed list in code (SIZES: XS…3XL). Deleted it. SheetForm takes `sizes` (Administration's active sizes): passed from the customer and Admin order pages and the sample pop-up; while the Sizes tab is empty there are no suggestions, any size can still be typed. orderedSizes now keeps the sheet's own order (it sorted by the fixed list); its unit test updated.

## Outcome

- Impact: no hardcoded sizes; suggestions follow Administration
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: add sizes in Administration → Sizes
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: hardcoded master data
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
