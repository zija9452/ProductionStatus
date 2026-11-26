---
id: 0825
title: Kiosk recommended option
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","mdm","tablet"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0825-kiosk-recommended-option.general.prompt.md
tests:
 - none
---

## Prompt

kon sa best and recommended he , short me wo bao b s

## Response snapshot

Recommended ManageEngine Free with the Single Web App kiosk (route A). It locks the tablet to our one URL, so there is no other browsing, and the camera is documented (Self Service app with Camera permission). Turn idle refresh off. Fallback if photo upload fails on the test tablet: Multi-app with Chrome + Camera, plus a Web Content Filter allowlist for our domain only.

## Outcome

- ✅ Impact: recommendation only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: test on one tablet.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
