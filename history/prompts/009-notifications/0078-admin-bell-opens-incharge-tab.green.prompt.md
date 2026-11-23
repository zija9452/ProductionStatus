---
id: 0078
title: Admin bell opens incharge tab
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 009-notifications
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["notifications","bugfix"]
links:
  spec: specs/009-notifications/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/notifications.ts
 - src/lib/requests/notifications.ts
 - tests/unit/notifications.test.ts
tests:
 - vitest pass (1 new); tsc, eslint clean
---

## Prompt

notification ayo thi mockup incharge k pas se admin ko , lekin us ne ss sports tab khola msg ka , q ?

## Response snapshot

Only "Message from Incharge" mapped to the Incharge tab; other Incharge events (Ready for your review) defaulted to the customer tab. New tested rule adminNotifChat(fromLabel): anything from an Incharge opens the Incharge chat, everything else the customer chat.

## Outcome

- Impact: Admin bell opens the right tab
- Tests: unit pass
- Files: listed above
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: tab chosen by one action name instead of sender
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
