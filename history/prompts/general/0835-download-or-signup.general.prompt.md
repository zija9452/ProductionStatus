---
id: 0835
title: Download or sign up
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","mdm"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0835-download-or-signup.general.prompt.md
tests:
 - none
---

## Prompt

free download likha he  download kr lun ya acc bnaun , or download tablet me krun jis me lock chahiye he ?

## Response snapshot

Do not download. "Free download" is the on-premises server, a Windows install that must run on our own PC around the clock. Choose "Sign up Cloud" and make an account on the computer, since ManageEngine runs the server. Nothing gets downloaded on the tablet either: the QR scan (or the ADB route) installs the agent.

## Outcome

- ✅ Impact: answer only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: cloud sign-up.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
