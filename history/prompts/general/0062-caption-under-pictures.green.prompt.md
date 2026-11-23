---
id: 0062
title: Caption under pictures
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["chat","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/chat.tsx
tests:
 - tsc, eslint clean
---

## Prompt

image k sath text he to text niche aye na , uper nhi

## Response snapshot

In chat bubbles the pictures/files now come first and the message text under them as a caption (WhatsApp style); sender name and time stay where they were.

## Outcome

- Impact: caption below pictures
- Tests: tsc/eslint
- Files: chat.tsx
- Next prompts: browser check
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
