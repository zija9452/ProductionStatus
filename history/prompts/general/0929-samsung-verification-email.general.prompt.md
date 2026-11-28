---
id: 0929
title: Samsung verification email source
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","samsung-account","debug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

whi same cheez , k email sent ki he , email a rhi he samsung ki , wo kahn se laun ?

## Response snapshot

Samsung sent the code to the email address of the Samsung account signed in on the tablet (shown on screen / in Settings → Accounts → Samsung account). Open that inbox on laptop/phone (check spam); if it's the company Gmail, check it. If unknown: ask manager/previous user; else account.samsung.com → Find ID / Reset password; last resort Samsung service center with purchase receipt. Don't factory reset until the Samsung account is removed (Reactivation Lock).

## Outcome

- ✅ Impact: owner knows where code goes.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: account removed / photo
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
