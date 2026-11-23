---
id: 0170
title: Admin designer chat
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["chat","admin","designer","inbox","notifications"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0044_admin_designer_chat.sql
  - src/lib/db/schema/request.ts
  - src/lib/domain/channels.ts
  - src/lib/domain/notifications.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/lib/requests/notifications.ts
  - src/app/(staff)/app/work-actions.ts
  - src/components/work/ChatPanel.tsx
  - src/components/work/StaffChat.tsx
  - tests/unit/channels.test.ts
tests:
  - npx vitest run (26 files, 278 passed)
  - npx tsc --noEmit (pass)
  - eslint on changed files (pass)
---

## Prompt

admin ne direct aqsa designer ko sent kr di changes , to msgs ka inbox nhi ata in k liye ?

(follow-up, choosing option 2 — a separate Admin ↔ Designer chat)
2.

## Response snapshot

Added a 4th chat `admin_designer` (per designer, peerId). It appears for Admin and that designer once Admin sent something straight to them (or a designer sent pictures to Admin / a message exists) — adminDesignerIds(). moveChannel(Admin, Designer) → admin_designer so Admin's send-back with its note shows there. Messages ring bells both ways (Message from Admin / Message from Designer); a designer's message puts the request in Admin's Inbox via new `request.admin_waiting` (migration 0044, applied to Neon) until Admin replies or presses ✓ Mark as handled. Bell links open the right tab.

## Outcome

- ✅ Impact: Admin and a designer can talk directly after a direct send-back
- 🧪 Tests: vitest 278 pass, tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: owner tries MR-1001 (Admin ↔ Aqsa tab); maybe let Admin start a chat with any designer
- 🧠 Reflection: Incharge does not see this chat (by choice of option 2)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
