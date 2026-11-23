---
id: 0044
title: Incharge designer and chat admin only
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["roles","incharge","designer","privacy","conversation","nav"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/StaffConversation.tsx
 - src/lib/domain/nav.ts
 - src/lib/domain/mockup-flow.ts
 - src/lib/domain/admin-rules.ts
 - src/lib/requests/workflow.ts
 - src/proxy.ts
 - src/lib/auth/active-role.ts
 - src/lib/auth/guards.ts
 - src/app/(staff)/app/layout.tsx
 - src/components/staff/Sidebar.tsx
 - src/components/admin/UsersAdmin.tsx
 - src/app/(staff)/app/actions.ts (deleted)
 - src/components/staff/RoleSwitch.tsx (deleted)
 - scripts/seed-dev-users.ts
 - tests/unit/nav.test.ts
 - tests/unit/mockup-flow.test.ts
 - tests/unit/admin-rules.test.ts
 - tests/e2e/admin-users.spec.ts
 - tests/e2e/staff-access.spec.ts
 - PROGRESS.md
tests:
 - tsc clean, eslint clean (whole project), vitest 211 passed
 - temp check on running server: combined incharge pages render, page sets role cookie
 - e2e updated, not run
---

## Prompt

or mene kaha tha k customer k sath ki hui chats designers ko or incharge ko show nhi krni hen 4
(mid-turn) ok
(mid-turn) ek sawal: ecommended
(mid-turn) all best practices k sath krna he ye

## Response snapshot

Customer chat hidden from non-admin staff on the server (messages except internal, reply files, chat-only history) and the panel shows only "Team notes". Incharge + Designer: role picker tick "Also works as a designer"; one sidebar (incharge pages + "My design work"); the proxy sets the active-role cookie from the page (design pages → designer), so pages and server actions act as that role with no other server changes; role switch removed; assign list shows "Name (me)" first; mockup self-submission goes straight to Admin (orders still return to the Incharge, who chooses production vs Admin). Dev incharges updated.

## Outcome

- Impact: owner's role model and chat privacy enforced
- Tests: unit 211 pass; e2e updated not run
- Files: listed above
- Next prompts: run e2e suite, commit
- Reflection: orders keep incharge review because only the incharge can send to production

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS (unit)
- Prompt variant (if applicable): n/a
- Next experiment: n/a
