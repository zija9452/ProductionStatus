---
id: 1545
title: Stop storing order Excel
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["order-sheet","cloudinary","privacy"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/OrderWizard.tsx
  - src/lib/requests/schemas.ts
tests:
  - tsc, eslint, vitest (877 pass)
---

## Prompt

nhi rkho na , cloudinary me na ajyen , preview hm de to rhen hen na , hmare pas na cloudinary me na ajyen ye stored na hon , db me hot o rha he enough he , mene ye bhi kaha tha

## Response snapshot

The order form no longer uploads the customer's Excel; it only reads the rows (saved in the database, shown as the preview). The upload request schema no longer accepts the "sheets" folder, so the server refuses an Excel upload even if sent around the app. Admitted the earlier upload contradicted the owner's wish.

## Outcome

- Impact: no customer Excel files stored anywhere
- Tests: tsc, eslint, 877 unit tests pass
- Files: 2
- Next prompts: private Cloudinary files
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
