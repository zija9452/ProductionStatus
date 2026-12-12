---
id: 1563
title: Customer settings login and security
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","settings","security","password","sessions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/app/(portal)/portal/security-actions.ts
  - src/components/portal/SecuritySettings.tsx
  - src/components/portal/ProfileForm.tsx
  - src/app/(portal)/portal/[tab]/page.tsx
  - src/lib/domain/device-name.ts
  - tests/unit/device-name.test.ts
tests:
  - tests/unit/device-name.test.ts (11 pass)
  - npx vitest run (76 files, 939 tests pass); tsc and eslint clean
---

## Prompt

customer's acc me setting page advanced and real world ki trha kro , with all vest practices

## Response snapshot

Settings now has two parts. Profile is unchanged. A new Login & security part has three sections:
- Login: shows the email and how they log in (password, Google).
- Password: change it with the current password, a strength bar, typing it twice and an option to sign out other devices; a Google-only account can set one. Wrong current passwords are limited to 5 per 15 minutes.
- Signed-in devices: a list with "This device", last active (by day) and IP, plus Sign out for each device and for all other devices.

Every action checks the signed-in customer and touches only their own sessions. Not added: email change, delete account, notification settings and two-step login. Not browser-tested.

## Outcome

- Impact: customers can manage their password and devices themselves
- Tests: unit pass; no browser test (by standing rule)
- Files: 6
- Next prompts: browser check of Settings; decide on 2FA / delete-account
- Reflection: sessions are read from the DB, not Better Auth listSessions (that needs a fresh session)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
