---
id: 0180
title: Change request in chats
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["change-request","chat","customer-portal"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/channels.ts
  - src/lib/domain/notifications.ts
  - src/lib/requests/workflow.ts
  - src/components/requests/chat.tsx
tests:
  - npx vitest run (286 passed)
  - npx tsc --noEmit (pass)
  - eslint (pass)
---

## Prompt

phr customer k pas q nhi ho rhi show ? chats me nhi hoti show ?

## Response snapshot

Change requests were not in inCustomerChat, so neither the customer's chat nor Admin's customer tab showed them. Now they do: "Change requested" (customer side, as a reply to that Rev's sent mockup), and "Change accepted" / "Change declined" (Admin side, with the reason). The kind is now in the action ("Change requested (approve)", "Change accepted (approved)"), so the chat says "request to approve this Rev" vs "change request", and "now approved" vs "new mockup coming". Bell texts use startsWith.

## Outcome

- ✅ Impact: the customer and Admin see the request and the answer in their chat
- 🧪 Tests: 286 pass
- 📁 Files: see list
- 🔁 Next prompts: browser check on MR-1001
- 🧠 Reflection: the 2 existing MR-1001 rows (before the kind suffix) show as "change request"

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
