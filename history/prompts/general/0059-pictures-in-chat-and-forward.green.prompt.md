---
id: 0059
title: Pictures in chat and forward
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["chat","images","forward","privacy"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/components/requests/chat.tsx
 - src/components/requests/Conversation.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/StaffConversation.tsx
 - src/components/work/ForwardDialog.tsx
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/customer-view.ts
 - tests/unit/customer-view.test.ts
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
 - tests/e2e/mockup-workflow.spec.ts
 - tests/e2e/filing-workflow.spec.ts
 - PROGRESS.md
tests:
 - vitest 230 passed (5 new); tsc, eslint clean
---

## Prompt

ok
(mid-turn) mtlb k jitni bhi images designer sent kre , wo ek sath forward kr sken incharge admin ko , or images is trha uper nhi blke chats me dikhen ?
(mid-turn) ok , edge case bhi discuss kia kro k ye best nhi lge ga ya kia hota he kia thk rhe ga, suggestion dia kro

## Response snapshot

Moves carry their revision pictures into the chats (Submitted Rev N, Approved by Incharge, Sent to customer incl. the customer's own chat) as one bubble; ↪ Forward on any bubble with files sends the same stored files to another chat of the viewer (server checks chat membership, write access, file visibility; customer only by Admin). Top gallery removed from staff panels with chats. Found and fixed customer data leak: customer page now gets only customer-facing notes, their chat's files and sent revisions (forCustomer + tests). Saved feedback memory: always give edge cases and suggestions.

## Outcome

- Impact: WhatsApp-like flow of pictures; tighter customer privacy
- Tests: unit pass; e2e updated not run
- Files: listed above
- Next prompts: browser check, e2e, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: pre-existing customer payload leak (fixed)
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
