---
id: 1590
title: Remove portal login and password cards
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","settings","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/components/portal/ProfileForm.tsx
 - src/components/portal/SecuritySettings.tsx (deleted)
 - src/app/(portal)/portal/security-actions.ts (deleted)
tests:
 - npx tsc --noEmit
 - npx eslint
---

## Prompt

customer portal > setting> remove reset password section Lat thre , login email , password section remove ot

## Response snapshot

Removed the Login (email) and Password (change password) cards from customer portal Settings, and the side menu that only linked to them; Settings now shows the header and the Profile card. Deleted SecuritySettings.tsx and security-actions.ts (no other users). Customers can still change a password through Forgot password on the login page.

## Outcome

- ✅ Impact: Settings shows Profile only.
- 🧪 Tests: tsc ok, lint ok; not browser-checked
- 📁 Files: listed above
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
