---
id: 0069
title: Remove review hint text
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["chat","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StaffChat.tsx
tests:
 - tsc, eslint clean
---

## Prompt

Rev 1 is waiting for your review. What you send here goes back to the designer as changes. Happy with it? Approve in the Admin tab ye text remove kr do

## Response snapshot

Removed the review hint line from all staff chat tabs (Incharge designer/Admin tabs and Admin's review hint); buttons keep their emphasis (Back / Approve main, Send plain).

## Outcome

- Impact: cleaner chat composer
- Tests: tsc/eslint
- Files: StaffChat.tsx
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
