---
id: 0033
title: Admin notification bell
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 009-notifications
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["notifications","firestore","bell","009"]
links:
  spec: specs/009-notifications/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/009-notifications/spec.md
 - specs/009-notifications/tasks.md
 - src/lib/domain/notifications.ts
 - tests/unit/notifications.test.ts
 - src/lib/db/schema/request.ts
 - drizzle/0017_notifications.sql
 - src/lib/realtime/signal.ts
 - src/lib/realtime/client.ts
 - src/lib/requests/notifications.ts
 - src/app/(staff)/app/notification-actions.ts
 - src/components/staff/StaffBell.tsx
 - src/app/(staff)/app/layout.tsx
 - src/components/work/WorkList.tsx
 - src/lib/requests/workflow.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - package.json
 - PROGRESS.md
tests:
 - tsc clean, eslint clean on changed files
 - vitest 203 passed (4 new)
 - manual two-browser check pending
---

## Prompt

ok , notification ka set up applicaytion me complete kro.

(mid-turn) kia comlete ho gya he , short me btao , kia reh gya he , kia fetaure add kia he ?

## Response snapshot

Built 009 part 1 on branch 009-notifications: Admin bell (unread count, list, click opens Inbox ?open=CODE, mark all read). Notifications derived from request_history rows to Admin; per-user read table notification_read (migration 0017 applied). Server signal via Firestore REST with service-account JWT (no server package), sent with after() once commits reach Admin (submit, customer message/reply/changes, incharge approval). Client listens with firebase onSnapshot on signals/admin, refetches bell and router.refresh() for sidebar counts/lists; 60 s fallback. Added firebase package only.

## Outcome

- Impact: Admin sees new requests/messages live
- Tests: unit 203 pass; manual check pending
- Files: listed above
- Next prompts: manual two-browser check; email via Resend; commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS (unit)
- Prompt variant (if applicable): n/a
- Next experiment: n/a
