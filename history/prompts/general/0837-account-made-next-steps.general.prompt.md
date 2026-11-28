---
id: 0837
title: Account made next steps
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
 - history/prompts/general/0837-account-made-next-steps.general.prompt.md
tests:
 - none
---

## Prompt

bna lia acc ab ?

## Response snapshot

Next steps after sign-up, one at a time:
1. Android Enterprise: link the company Gmail (Managed Google Play); the exact menu is not in the docs, so find it under Enrollment / Android and send a screenshot if unsure.
2. Create the group "Production Tablets".
3. Grant the Self Service app Camera permission.

Stop after these and report back. Meanwhile, the app changes still need commit + deploy before the kiosk URL can be used.

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: screenshot or confirmation of steps 1–3.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
