---
id: 0035
title: Customer bell without stage updates
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 009-notifications
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["notifications","customer","bell","firestore"]
links:
  spec: specs/009-notifications/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/notifications.ts
 - tests/unit/notifications.test.ts
 - src/lib/realtime/signal.ts
 - src/lib/requests/notifications.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/notification-actions.ts
 - src/app/(portal)/portal/notification-actions.ts
 - src/components/ui/NotificationBell.tsx (replaces staff/StaffBell.tsx and portal/Bell.tsx)
 - src/components/portal/PortalShell.tsx
 - src/app/(portal)/portal/layout.tsx
 - src/app/(staff)/app/layout.tsx
 - specs/009-notifications/spec.md
 - specs/009-notifications/tasks.md
 - PROGRESS.md
tests:
 - vitest 206 passed (3 new customer tests)
 - tsc, eslint clean
 - one-off query check against Neon (admin + customer lists) OK
---

## Prompt

3, ye nhi ho skta , qk hmara local server pr hoga production , ye updates na mile status ki client ko ,

## Response snapshot

Built the customer bell without production stage updates: events = mockup sent for approval, J&S reply, J&S question, dispatch (note hidden). Queries take an audience (admin/customer), one shared NotificationBell component used by staff layout and portal shell, per-customer opaque Firestore signal (c_ + HMAC) fired after commits that reach the customer (workflow moves, adminReply, dispatch).

## Outcome

- Impact: customers see live notifications for their own requests
- Tests: 206 unit pass; manual two-browser check pending
- Files: listed above
- Next prompts: manual check, e2e, commit
- Reflection: dispatch included since only stage updates were excluded; easy to drop

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
