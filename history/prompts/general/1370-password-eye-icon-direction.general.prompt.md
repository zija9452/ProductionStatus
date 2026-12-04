---
id: 1370
title: Password eye icon direction
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["auth","password","ui","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1370-password-eye-icon-direction.general.prompt.md
tests:
 - none
---

## Prompt

tm ne ulta kia he kia ? bnd k wakt kholna or kholne k wakt bnd krna ?

## Response snapshot

No, nothing was reversed. The component was not changed, only reused. When the password is hidden it shows an open eye ("tap to see"); when it is visible it shows a crossed-out eye ("tap to hide"). The icon shows what tapping will do, which is how Google and Microsoft do it, and it matches the customer page. I offered to flip it everywhere if the user wants the icon to show the current state instead.

## Outcome

- ✅ Impact: Explained the icon behavior; no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Flip the icon if the user wants.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
