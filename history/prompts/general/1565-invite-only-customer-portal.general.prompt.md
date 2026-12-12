---
id: 1565
title: Invite-only customer portal advice
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","auth","invite","best-practice"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

lekin ye portal to hmara he or ek customer ka acc setup me time lgta he  , to wo foran se na bnaye ., blke agr hm bna kr den use ? to ?? or google login ka hta den sirf email rkhen ? qk ye portal he hr kisi ko use krne nhi den ge hm , ye sirf hmare customer k liye hen , to is k liye kia best practice hogi ??

## Response snapshot

Recommended an invite-only portal:
- Turn off public sign-up and Google login.
- Admin → Customers → "Add customer" (club, name, email, phone) creates the account and gives a one-time invite link, valid 7 days.
- Admin sends the link on WhatsApp (Copy link) or by email once Resend is set.
- The customer opens it, sets their own password, and is in.
- Admin never knows the password. Forgot password stays (needs email, or Admin makes a new link).

Asked for approval before building.

## Outcome

- Impact: decision pending
- Tests: none
- Files: none
- Next prompts: build invite-only flow
- Reflection: WhatsApp copy-link removes the hard need for email on day one

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
