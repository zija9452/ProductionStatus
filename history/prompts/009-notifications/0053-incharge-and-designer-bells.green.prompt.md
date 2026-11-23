---
id: 0053
title: Incharge and designer bells
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 009-notifications
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["notifications","incharge","designer","firestore"]
links:
  spec: specs/009-notifications/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/notifications.ts
 - src/lib/domain/request.ts
 - tests/unit/notifications.test.ts
 - src/lib/realtime/signal.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/notifications.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(staff)/app/notification-actions.ts
 - src/app/(staff)/app/layout.tsx
 - src/components/ui/NotificationBell.tsx
 - src/components/work/StaffChat.tsx
 - PROGRESS.md
tests:
 - vitest 225 passed (3 new); tsc, eslint clean
 - team query checked against Neon (mockup.incharge: "New job from Admin")
---

## Prompt

incharge k pas bh to notifications hon na

## Response snapshot

Added Incharge and designer bells: rows to "<Dept> Incharge" (incharge) or "<Dept> Designer · name" on their own job (designer), plus chat rows written per message (Message from Admin / Incharge / Designer) so the other side's bell rings. Each row opens the right page and chat tab. Signals i_mockup / i_filing and d_<hash>; an Incharge who designs listens to both. Fixed chat rows showing twice in staff chats (chat history rows were rendered as moves).

## Outcome

- Impact: every staff role in the design flow gets live notifications
- Tests: unit pass; DB query checked
- Files: listed above
- Next prompts: browser check, e2e, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: duplicate chat rows (fixed)
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
