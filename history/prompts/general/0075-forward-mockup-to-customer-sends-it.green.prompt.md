---
id: 0075
title: Forward mockup to customer sends it
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["workflow","forward","customer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ForwardDialog.tsx
tests:
 - vitest 233 passed (2 new); tsc, eslint clean
---

## Prompt

mene direct forward kiye hen admin se customer ko mockup , to still admin k pas he task me

## Response snapshot

Forward was only a chat message, so the request stayed with Admin (no approval step for the customer). New tested rule forwardSendsMockup: Admin reviewing a mockup who forwards exactly the pending revision's pictures to the customer runs "Send mockup to customer" (the move carries the pictures and the message); other files stay a message. Forward dialog says so. For MR-1078 Admin still needs to press Send mockup to customer once.

## Outcome

- Impact: forwarding the mockup to the customer moves the request to the customer
- Tests: unit pass
- Files: listed above
- Next prompts: Admin sends MR-1078 to the customer
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
