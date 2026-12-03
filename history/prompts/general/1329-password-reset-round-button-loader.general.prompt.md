---
id: 1329
title: Password reset round button loader
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui", "loader", "password-reset"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/app/(auth)/reset-password/page.tsx
  - src/components/ui/Button.tsx
  - src/app/(staff)/app/layout.tsx (reverted PHR 1328 change)
  - src/app/(portal)/portal/layout.tsx (reverted PHR 1328 change)
  - src/components/ui/Loaders.tsx (reverted PHR 1328 change)
tests:
  - tsc + eslint; screenshots at 1366px (click) and 390px (Enter) with a delayed auth call
---

## Prompt

password reset pr bola tha mene ,

(Clarified via question: loader on button press; "orange ya black" = the loader's colours.)

## Response snapshot

Reverted the misunderstood reload-loader change from PHR 1328.

On the password reset page:
- both buttons ("Send reset link", "Save new password") now show a round spinner while working;
- the spinner is a black ring with an open side that shows the orange button through;
- added a `round` prop to Button/ButtonSpinner (other buttons keep the square spinner);
- switched the forms from `<form action>` to onSubmit, because action-state updates only render at the end, so the loader never showed;
- network errors now show a message.

Verified with screenshots on wide (click) and phone (Enter).

## Outcome

- ✅ Impact: Round orange/black loader on reset buttons; reload loader change undone.
- 🧪 Tests: tsc, eslint, visual check 2 widths
- 📁 Files: 2 changed, 3 reverted
- 🔁 Next prompts: none
- 🧠 Reflection: ask when a short request could mean two pages.

## Evaluation notes (flywheel)

- Failure modes observed: misread "reset" as page reload in PHR 1328
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, screenshots PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
