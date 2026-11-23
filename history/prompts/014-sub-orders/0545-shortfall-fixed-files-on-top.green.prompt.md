---
id: 0545
title: Shortfall fixed files on top
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui","files"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallList.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

Fixed files
2 files
· 179 KB
Show files
E:\JNS Portal\Filing Incharge\Hifza\ss sports\OR-1001-2 - Team name\shortfalls\OR-1001-2-S2
Copy path

 , shortfall me incharge jb check krta he file to ye neeche q ? order me to uper hota he ya beech me? kahn hota he ?

(follow-up) ok

## Response snapshot

Order panel shows print files at the very top (WorkList.tsx:722); shortfall panel showed Fixed files after the fields. On "ok", moved the Fixed files section to the top of the shortfall detail panel, before the fields, same as an order. Type-check passes.

## Outcome

- Impact: Incharge/Printing see fixed files first, consistent with orders.
- Tests: tsc clean; browser check pending.
- Files: src/components/work/ShortfallList.tsx
- Next prompts: owner browser check.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
