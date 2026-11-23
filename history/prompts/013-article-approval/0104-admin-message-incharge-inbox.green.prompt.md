---
id: "0104"
title: "Admin message in Incharge Inbox"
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
  - src/lib/db/schema/request.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/components/work/WorkList.tsx
  - src/components/work/ChatPanel.tsx
  - src/components/work/StaffChat.tsx
  - src/app/(staff)/app/work-actions.ts
tests:
  - npm test (271 passed), tsc, eslint
---

## Prompt

msgs aya he admin ne dia he , incharge k pas aya hi nhi onbox me , q ?
(then) isi trha agr koi desiner sawal kre tb bhi incharge k pas inbox me aye

## Response snapshot

Same cause as designer messages: nothing flagged the Admin's message for the Incharge (MR-1105 is with the designer,
so it was not in the Incharge's list). `request.designer_waiting` now also holds "admin": the Admin writing (or
forwarding) to the Incharge adds it, the Incharge replying in that chat or "✓ Mark as handled" removes it. Status
"Message from Admin, <designer>". MR-1105 flagged for the Admin's unanswered "here ius the logo.". Designer questions
were already covered by 0103.

## Outcome

- Impact: the Incharge's Inbox shows every unanswered message to them (Admin and each designer).
- Tests: unit 271 pass; not tried in the browser by the agent.
