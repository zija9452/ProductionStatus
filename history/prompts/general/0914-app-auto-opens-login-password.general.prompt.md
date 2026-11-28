---
id: 0914
title: App auto opens, login password
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","login","explainer"]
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

or wo app hmari khud a jaye gi is me ? ya dalni pri gi ? or us ka password ?

## Response snapshot

Our app is a website, so nothing installs: the kiosk profile opens https://jnsproduction.vercel.app/app automatically in the secure browser after enrollment. Login: Admin types the department account (camera) username + password once — same password set in our Administration page; staff never see it. Session stays (12h now, 30 days after deploy). Forgot password → reset from Administration. Offered deploy now.

## Outcome

- ✅ Impact: owner knows login flow.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: deploy / reset tablet
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
