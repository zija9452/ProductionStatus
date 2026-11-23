---
id: 0068
title: Send to designer during review sends back
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["workflow","chat","review"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/StaffChat.tsx
 - src/components/work/ForwardDialog.tsx
 - PROGRESS.md
tests:
 - vitest 231 passed; tsc, eslint clean
---

## Prompt

incharge ne send click kia he , ya forward kia he , to ana chahiye he na designer k tasks me

## Response snapshot

New rule sendsBackToDesigner (tested): while a revision waits for the Incharge's review, anything the Incharge sends to the designer sends the job back. Designer tab in that state has only "↩ Back to Designer" (no plain Send); forwarding to the designer then also runs the back move (note = the message or "Please see the N forwarded files."), and the forward dialog says so. Outside review, Send/Forward stay messages only.

## Outcome

- Impact: Incharge's natural action (send / forward to designer) returns the job to My tasks
- Tests: unit pass
- Files: listed above
- Next prompts: Incharge redoes MR-1078 back to designer
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
