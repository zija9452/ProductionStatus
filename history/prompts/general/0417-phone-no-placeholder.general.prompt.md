---
id: 0417
title: Phone fields without number placeholder
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["customer", "phone", "international", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(auth)/login/login-form.tsx
 - src/app/(auth)/login/actions.ts
 - src/app/(auth)/complete-profile/page.tsx
 - src/app/(auth)/complete-profile/actions.ts
 - src/components/portal/ProfileForm.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

placeholder me koi nmb naa dalo , qk netrnational client bhi hen wo

## Response snapshot

Removed the "0300 1234567" placeholder from the phone fields (sign up, complete profile, Settings). The invalid-number message no longer shows a Pakistani example: "Enter a valid phone / WhatsApp number. Outside Pakistan, start with + and your country code." Validation (libphonenumber, default PK) already accepts international numbers given with + and the country code.

## Outcome

- ✅ Impact: no Pakistan-only hint for international clients
- 🧪 Tests: tsc clean
- 📁 Files: listed above
- 🔁 Next prompts: maybe a country picker later
- 🧠 Reflection: a number without + is read as Pakistani

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
