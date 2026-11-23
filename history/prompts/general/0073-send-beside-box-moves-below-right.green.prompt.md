---
id: 0073
title: Send beside box moves below right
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
 - src/components/work/StaffChat.tsx
 - src/components/work/StaffConversation.tsx
tests:
 - tsc, eslint clean; vitest pass
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG  is ki ui thk kro send button input k brabr me aye , or right side pr hi rhe send back to incharge ka ,

## Response snapshot

Composer: `stacked` replaced by `below`. Send (or the single button of the moment: Assign / Send to Incharge / ↩ Back to Designer while reviewing) sits next to the box; other moves (↩ Back to Incharge, Approve · send to Admin, Send mockup to customer) sit on the right of the hint row under the box. The box keeps at least 12rem and a long button wraps to its own line on the right instead of squeezing it.

## Outcome

- Impact: Send always beside the input; review moves bottom-right
- Tests: unit pass
- Files: listed above
- Next prompts: browser check
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
