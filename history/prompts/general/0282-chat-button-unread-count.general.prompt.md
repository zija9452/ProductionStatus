---
id: 0282
title: Chat button counts only unread
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["portal","chat","unread"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/Conversation.tsx
tests:
 - npx tsc --noEmit
 - npx eslint src/components/requests/Conversation.tsx
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , msgs seen kr liye hen , ab bhi 3 hi likha a rha he

## Response snapshot

Badge counted all J&S messages. Now stores the time of the last J&S message seen (localStorage per request code, set while the drawer is open) via useSyncExternalStore; badge counts only newer J&S messages. Per-browser only; no DB change.

## Outcome

- ✅ Impact: badge clears after opening the chat
- 🧪 Tests: tsc + eslint clean; owner browser check pending
- 📁 Files: 1 changed
- 🔁 Next prompts: DB-backed seen if cross-device needed
- 🧠 Reflection: localStorage chosen to avoid a migration

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
