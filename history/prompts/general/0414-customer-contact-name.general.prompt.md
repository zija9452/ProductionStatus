---
id: 0414
title: Customer contact name in account
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["customer", "profile", "schema"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/customer.ts
 - drizzle/0076_customer_contact_name.sql
 - src/lib/customers/create-customer.ts
 - src/app/(auth)/login/actions.ts
 - src/app/(auth)/login/login-form.tsx
 - src/app/(auth)/complete-profile/actions.ts
 - src/app/(auth)/complete-profile/page.tsx
 - src/components/portal/ProfileDialog.tsx
 - src/components/portal/PortalShell.tsx
 - src/app/(portal)/portal/layout.tsx
 - tests/e2e/customer-edge.spec.ts
 - tests/e2e/customer-signup.spec.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (457 passed)
---

## Prompt

mtlb hmy lena chahiye he kia username ?

ok , dal do user name bhi , lekin sb jga company name hi rhe , jesa abhi he , bs us user k account me company name k neeche user name a jaye

(mid-turn) or abhi ss sports me koi user name dal do

## Response snapshot

Recommended a "contact person" name (not a login username). Added customer.contact_name (text, default '', migration 0076). "Your name" is required in sign up, complete profile and Edit profile. The portal account card shows the club / company name with the contact name under it (email when empty); everywhere else stays the club / company name. e2e sign-up tests fill the new field. Set ss sports → "Ali Raza".

## Outcome

- ✅ Impact: customer's own name kept and shown only in their account
- 🧪 Tests: tsc, eslint, vitest pass; e2e not run
- 📁 Files: listed above
- 🔁 Next prompts: owner check of the portal account card
- 🧠 Reflection: older customers have no name until they edit their profile

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
