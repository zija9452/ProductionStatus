---
id: 0070
title: Enforce send back on server
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["workflow","bugfix","chat"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/StaffChat.tsx
tests:
 - tsc, eslint clean; vitest pass
---

## Prompt

designer me my task me nhia  rha he jb incharge koi msg sent kre to ,

## Response snapshot

DB: at 09:59 the Incharge's message to the designer was stored as a plain chat message; MR-1078 stayed with the Incharge (Rev 1 pending). Causes: Ctrl+Enter still triggered plain Send, and the rule lived only in the UI. Fix: sendStaffMessage enforces sendsBackToDesigner on the server (files posted as a message, then the back move with the text as the reason → designer's My tasks); Ctrl+Enter in that tab now triggers Back to Designer.

## Outcome

- Impact: Incharge messages to the designer during review always return the job
- Tests: unit pass
- Files: listed above
- Next prompts: Incharge sends again on MR-1078 after refresh
- Reflection: rules must be enforced server-side, not only by button visibility

## Evaluation notes (flywheel)

- Failure modes observed: UI-only rule bypassed by keyboard shortcut / stale tab
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
