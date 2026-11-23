---
id: 0283
title: Chat images show full not cropped
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["chat","images","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/chat.tsx
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye chats me bhi images cut ho rhi hen , complete nhi a rhi hen

## Response snapshot

Chat pictures (single and album tiles) used object-cover; changed to object-contain with a sunken tile background so the whole picture shows. Applies to customer and staff chats (shared component).

## Outcome

- ✅ Impact: full pictures in chat
- 🧪 Tests: none (CSS); owner browser check pending
- 📁 Files: 1 changed
- 🔁 Next prompts: none
- 🧠 Reflection: same fix as gallery 0281

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
