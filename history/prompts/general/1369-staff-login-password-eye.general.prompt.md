---
id: 1369
title: Staff login password eye
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["auth","staff-login","ui","password"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(auth)/staff/login/page.tsx
 - history/prompts/general/1369-staff-login-password-eye.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

In customer login page and staff login page ,have no password eye .

Oh yes , customer page has eye in password , but the staff page have not

## Response snapshot

Customer login already used PasswordInput (eye). Staff login used a plain Input type="password". Swapped it for the same PasswordInput component, so staff now get the show/hide eye and the Caps Lock warning. Type check passes.

## Outcome

- ✅ Impact: Staff login password box has the eye toggle and Caps Lock warning.
- 🧪 Tests: tsc --noEmit passed.
- 📁 Files: src/app/(auth)/staff/login/page.tsx
- 🔁 Next prompts: Reset-password page also lacks the eye (optional).
- 🧠 Reflection: Reuse the existing component instead of adding a new one.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
