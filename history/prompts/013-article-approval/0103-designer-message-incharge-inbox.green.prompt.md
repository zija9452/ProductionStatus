---
id: "0103"
title: "Designer message in Incharge Inbox"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["mockup", "incharge", "inbox", "chat"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0032_designer_waiting.sql
  - src/lib/db/schema/request.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/lib/requests/lists.ts
  - src/app/(staff)/app/work-actions.ts
  - src/components/work/WorkList.tsx
  - src/components/work/ChatPanel.tsx
  - src/components/work/StaffChat.tsx
tests:
  - npm test (271 passed), tsc, eslint
---

## Prompt

designer imcharge ko msg bhejta he to wo imbox me nhi ati req , q ?
(then) designer 1 jo he wo incharge ko msg bhejta he to wo nhi ata inbpx me

## Response snapshot

Cause: the Incharge's Inbox only listed requests at the Incharge; no flag was set when a designer wrote. Added
`request.designer_waiting` (migration 0032): a designer's message adds them, the Incharge's reply in that designer's
chat (or "✓ Mark as handled") takes them off. Incharge Inbox also lists requests with someone waiting, status
"Designer message · <names>", and the request opens on that designer's chat.

## Outcome

- Impact: designer messages reach the Incharge's Inbox, per designer.
- Tests: unit 271 pass; migration applied; not tried in the browser by the agent.
- Follow-up: Incharge ↩ with a note to that designer does not clear it (only a chat reply / mark handled).
