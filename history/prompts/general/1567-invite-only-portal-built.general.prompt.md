---
id: 1567
title: Invite-only customer portal built
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","auth","invite","email","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/invite.ts
  - src/lib/customers/invite.ts
  - src/lib/auth/emails.ts
  - src/lib/auth/auth.ts
  - src/app/(auth)/invite/[token]/page.tsx
  - src/app/(auth)/invite/[token]/invite-form.tsx
  - src/app/(auth)/invite/[token]/actions.ts
  - src/app/(auth)/login/login-form.tsx
  - src/app/(auth)/login/actions.ts
  - src/app/(auth)/login/page.tsx
  - src/app/(staff)/app/administration/actions.ts
  - src/components/admin/CustomersAdmin.tsx
  - tests/unit/invite.test.ts
tests:
  - tests/unit/invite.test.ts (6 pass)
  - npx vitest run (76 files, 934 pass); tsc, eslint clean
---

## Prompt

ok start kro ab

(mid-turn) email from me mera email dala hua he

## Response snapshot

Built the invite-only portal:
- Sign-up is disabled in Better Auth (disableSignUp) and Google is removed.
- The login page has only Log in plus a "New customer?" line.
- Admin → Customers → Add customer creates the user and profile without a password and emails an invite (random 32-byte token; only its SHA-256 is stored in the verification table; 7 days; one use; resending replaces the old one). A Copy link box is shown for WhatsApp.
- The status shows Invited, then Active.
- The customer Details page has "Send a new invite".
- /invite/<token> lets the customer set a password (strength bar, confirm), verifies the email, logs them in and goes to /portal/status. The page has noindex and no-referrer.
- Every add and resend is written to the audit log.
- The 3 existing customers all use passwords, so nobody is affected.
- EMAIL_FROM: a Gmail address can't be the sender in Resend; a verified domain is needed.

## Outcome

- Impact: portal is invite-only
- Tests: unit pass; not browser-tested
- Files: 13
- Next prompts: Resend domain setup; browser test add-customer → invite → set password
- Reflection: no migration needed (verification table reused)

## Evaluation notes (flywheel)

- Failure modes observed: staff-ring coverage test caught a missing ring in acceptInvite (fixed)
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
