---
id: 1211
title: After approval resolved customers empty
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["after-approval", "debug", "customer-dropdown"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (investigation only)
tests:
 - DB query: request_history change_* / reopened / tp_change_* rows
---

## Prompt

http://localhost:3000/app/after-approval?tab=resolved in this page customer list is not fetching data

## Response snapshot

Investigated AfterApprovalChanges.tsx and customer-approvals.ts (resolvedChangePage, tpResolvedChangeList). The Customer dropdown is built only from the rows on the tab, not from the customer table. Queried the dev Neon DB: 0 rows of kind change_requested / change_accepted / change_declined / reopened and 0 tp_change_* rows, so the Resolved tab and its dropdown are empty because there is no data, not because fetching fails. Noted a small real gap: on Resolved the dropdown uses only the first 200 rows and does not grow after "Load more". Asked the user whether the dropdown should list all customers instead.

## Outcome

- ✅ Impact: Root cause found (no resolved change requests in DB); no code changed.
- 🧪 Tests: DB count queries only.
- 📁 Files: none modified.
- 🔁 Next prompts: Decide whether the dropdown should list all customers; optionally fix the Load-more gap.
- 🧠 Reflection: Check data before assuming a fetch bug.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
