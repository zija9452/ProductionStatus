---
id: 0040
title: Inbox admin turn only
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["inbox","notifications","flow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/lib/requests/notifications.ts
 - PROGRESS.md
tests:
 - tsc, eslint clean
---

## Prompt

ary bhaee , mjhe ye flow nhi a rha he samjh , admin ne incharge ko assign kr dia to hat jaye inbox se , mockup me dikh to rha he , k incharge ko de dia he , to phr ? or agr dubara admin ne kch kehna ho to > designer ko? assign krne k bd to kese kahe ga ? mockup me ja kr

## Response snapshot

Inbox filter is now Admin's turn only (at = admin); an open customer message no longer keeps a forwarded request there. Admin bell links go to /app/mockups or /app/orders ?open=CODE when the request is not with Admin. Explained: after forwarding, Admin opens the request from Mockups and uses Conversation > Customer (to the customer) or Internal notes (to Incharge/Designer).

## Outcome

- Impact: MR-1078 leaves the Inbox; stays visible under Mockups with its "Customer message" status
- Tests: tsc/eslint
- Files: listed above
- Next prompts: staff bells so Incharge/Designer get notified of internal notes
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
