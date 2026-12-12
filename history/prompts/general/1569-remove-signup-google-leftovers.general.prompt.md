---
id: 1569
title: Remove sign-up and Google leftovers
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cleanup","auth","google","customer-delete"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/auth-rules.ts
  - src/lib/auth/auth.ts
  - src/lib/auth/guards.ts
  - src/app/(auth)/complete-profile/ (deleted)
  - src/app/(portal)/portal/profile-actions.ts (moved updateProfile here)
  - src/app/(portal)/portal/security-actions.ts
  - src/components/portal/SecuritySettings.tsx
  - src/components/portal/ProfileForm.tsx
  - src/app/(portal)/portal/[tab]/page.tsx
  - src/components/admin/CustomersAdmin.tsx
  - src/components/auth/AuthFrame.tsx
  - tests/unit/auth-rules.test.ts
  - tests/integration/account-linking.test.ts (deleted)
  - tests/e2e/customer-signup.spec.ts (deleted)
  - tests/e2e/customer-edge.spec.ts
tests:
  - npx vitest run (75 files, 927 pass); tsc, eslint clean
---

## Prompt

yeah remove unnecessary code

(mid-turn) jns
jnsdev2005@gmail.com ye customer delte kr do jns
jnsdev2005@gmail.com ye bhi

## Response snapshot

Removed leftovers from sign-up and Google:
- Deleted: the Complete profile page, the Google account hook, googleLinkAllowed with its tests, the "or" divider, set-password, the "Log in with" row, the Sign-up column, MSG.googleOnly and MSG.staffEmail, and the sign-up e2e test.
- A customer with no password yet is told to use their invite link.
- Deleted the customer "jns" (jnsdev2005@gmail.com), which had no orders or other data; 2 customers remain.

## Outcome

- Impact: less dead code; one test customer removed
- Tests: unit pass
- Files: 15
- Next prompts: Gmail sending setup
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
