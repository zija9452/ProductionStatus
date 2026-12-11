---
id: 1514
title: Split super admin and admin logins
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["roles","admin","accounts","dev-tools"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/dev/switch-actions.ts
 - src/components/dev/DevSwitcher.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

sahi kro user name , and name , super admin alg aye or admin alg , or dev uper bhi

## Response snapshot

Main login renamed to name "Super Admin", username "super.admin" (matches SUPER_ADMIN_USERNAME the user set in .env.local; an earlier step renamed it to "superadmin" first, then corrected). New login created: name "Admin", username "admin", role Admin (not Super), random password stored so a Super Admin can view it in Users. DEV switcher: separate "Super Admin" and "Admin" groups. Restart the dev server for the env change.

## Outcome

- ✅ Impact: Two separate logins; dev menu shows them apart.
- 🧪 Tests: tsc pass; DB checked.
- 📁 Files: switch-actions.ts, DevSwitcher.tsx; data: user rows
- 🔁 Next prompts: log in as admin to test the Admin view.
- 🧠 Reflection: Read .env.local before renaming; the user had already picked super.admin.

## Evaluation notes (flywheel)

- Failure modes observed: guessed username before re-reading env
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
