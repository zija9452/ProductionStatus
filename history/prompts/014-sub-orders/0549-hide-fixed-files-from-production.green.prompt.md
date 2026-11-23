---
id: 0549
title: Hide fixed files from production
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","files","production"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/shortfall-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Fixed files
2 files
· 179 KB
Show files
E:\JNS Portal\Filing Incharge\Hifza\ss sports\OR-1001-2 - Team name\shortfalls\OR-1001-2-S2
Copy path

 order me ye nhi ata pd k pas , to shortfall me q a rha he ?

## Response snapshot

On an order, production stages see no print files (Printing gets only a Download box, no path). The shortfall detail sent fixFiles to every role. Now the server sends fixFiles only to the filing team, Admin and Printing (which gets the Download); Transfer, Cutting and later stages get none.

## Outcome

- Impact: production after Printing no longer sees the server path, as on an order.
- Tests: tsc and eslint clean; browser check pending.
- Files: src/app/(staff)/app/shortfall-actions.ts
- Next prompts: none
- Reflection: "pd" read as production department.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
