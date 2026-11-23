---
id: 0014
title: Conversation flow and revisions
stage: explainer
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 011-product-patterns
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["conversation","inbox","revisions","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

Index me admin k pas aya mockup to admin ko sent krne quary krne ka msg kahn gya ??is ko advanced to kro , samjhao flow kia he , short me , or hr revesions k alg histoty hogi na text ki ?? mtlb jese hm wtsp use krte hen , sb chats me show hota he ? kea flow he is ka ?

## Response snapshot

Explained: old Reply/Ask buttons were replaced by the Conversation panel (Customer tab: Send / Send & wait for customer; Internal notes) placed below the Action box in the Inbox detail panel (WorkList.tsx:204). "Send & wait" only shows when the request is new with Admin (mockup-flow.ts:42 allows "ask" only without pendingRev); when a designer's revision is in review the actions are Send to customer / Send back, so only plain Send shows. One chat per request (WhatsApp-like), request_message has no rev column, so revisions are not separated; history table does carry rev. Asked the user which upgrades to build (revision dividers + rev-tagged messages, conversation placement/badge, Send & wait during review, canned replies/unread).

## Outcome

- Impact: informational; awaiting user choice before code
- Tests: none
- Files: none
- Next prompts: implement chosen conversation upgrades
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
