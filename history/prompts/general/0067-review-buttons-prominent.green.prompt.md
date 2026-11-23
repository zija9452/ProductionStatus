---
id: 0067
title: Review buttons prominent
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["chat","review","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StaffChat.tsx
 - src/components/work/ChatMoves.tsx
tests:
 - tsc, eslint clean; vitest pass
---

## Prompt

again revision di he incharge ne designer ko to my task me nhi aye ga wo ? ana chahiye he na

## Response snapshot

DB showed no "Sent back": MR-1078 still with the Incharge, Rev 1 pending; the Incharge had pressed Send (message only). UX fix: during a review the move (↩ Back to Designer / Approve · send to Admin / ↩ Back to Incharge) is the main orange button with Send plain next to it, plus a hint line in the tab explaining where each choice is. Back to Designer does put the job in the designer's My tasks.

## Outcome

- Impact: Incharge can't mistake Send for sending back
- Tests: unit pass
- Files: listed above
- Next prompts: user retries Back to Designer
- Reflection: earlier I had made Send primary in review tabs; that caused this

## Evaluation notes (flywheel)

- Failure modes observed: misleading button emphasis
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
