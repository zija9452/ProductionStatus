---
id: 0292
title: Chat drawer pushes request content
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["portal","chat","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/globals.css
 - src/components/requests/CustomerRequests.tsx
tests:
 - none (CSS)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG, is ki ui thori thk honi chahiye he , chats open hoti he to button hide ho jaty hne , ya ye thk he aese hi ??

## Response snapshot

The 420px chat drawer covered the right-aligned Approve / Request changes buttons (and auto-opens exactly when they matter). Added `.chat-push` on the request wrapper; CSS `body:has(#conversation:not([hidden])) .chat-push { padding-right: 436px }` from 640px up, so content moves aside while chat is open. Phones unchanged (full-screen drawer).

## Outcome

- ✅ Impact: buttons visible with chat open
- 🧪 Tests: none; owner browser check pending
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: pure CSS via :has, no extra state

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
