---
id: 0060
title: Incharge message in admin inbox
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["inbox","chat","incharge"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0019_incharge_message.sql
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/notifications.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/WorkList.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/ChatPanel.tsx
 - PROGRESS.md
tests:
 - tsc, eslint clean; vitest pass; migration applied; one-time backfill set MR-1078
---

## Prompt

3 files forward ki he incharge ne admin ko , to inbox me q nhi aya he ?

## Response snapshot

Added request.incharge_message (migration 0019): set when the Incharge writes or forwards to Admin, cleared when Admin answers in that chat or marks it handled. Admin Inbox = Admin's turn OR open customer message OR open Incharge message; row reason "Incharge message"; reason chip renamed "Messages"; Admin's Incharge tab shows a banner with "Mark as handled" and opens first; bell link opens the Inbox. Backfilled existing data (MR-1078).

## Outcome

- Impact: Incharge questions/forwards wait in Admin's Inbox until handled
- Tests: unit pass
- Files: listed above
- Next prompts: browser check, commit
- Reflection: earlier suggestion (Incharge question in Inbox) was left unbuilt until asked again

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
