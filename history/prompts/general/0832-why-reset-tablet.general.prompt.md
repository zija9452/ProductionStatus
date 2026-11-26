---
id: 0832
title: Why reset the tablet
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","mdm","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0832-why-reset-tablet.general.prompt.md
tests:
 - none
---

## Prompt

lekin tablet reset q krna he ?

## Response snapshot

Android lets an app become device owner (full control, the true lock) only during first setup, before any account is added. Google's rule exists so that no app can secretly take over a phone that is already in use. A brand-new tablet needs no reset: scan the QR on its first screen. A used tablet needs a reset, or the ADB route (USB from a PC, all accounts removed, no reset), which ManageEngine documents but which is more technical. Back up anything on a used tablet first.

## Outcome

- ✅ Impact: explanation only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: sign up.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
