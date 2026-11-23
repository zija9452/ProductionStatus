---
id: 0280
title: Customer chat drawer with floating button
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["portal","chat","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/Conversation.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/components/requests/chat.tsx
 - src/components/requests/CustomerActions.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (changed files)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , is me conversation space le rhi he bht zyada , hm is ki koi or uirkh skty hen ?? jese k three lines or dot or chat icon ?

## Response snapshot

Customer request page: chat column removed; floating round chat button (bottom-right) opens a right-side drawer (420px, full width on phone, ✕ / Esc closes). Auto-opens when J&S waits for the customer (question, mockup/article/test print to decide) and on any #conversation link. Red dot when action needed, else count of J&S messages. Drawer stays mounted so drafts survive. Thread got fill="always".

## Outcome

- ✅ Impact: request page uses full width
- 🧪 Tests: tsc + eslint clean; owner browser check pending
- 📁 Files: 4 changed
- 🔁 Next prompts: owner check in browser
- 🧠 Reflection: action buttons live in chat, so auto-open when waiting is essential

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
