---
id: 1566
title: Invite by email flow plan
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","auth","invite","email","plan"]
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

 The app gives you a one-time invite link, valid for 7 days. Send it on WhatsApp with the "Copy link" button, or by email once Resend is set up . oh to ye link hm customer ko den ge ?? lekin hm email kren ge ye link customer ko , flow kia he or plan ? and use bets prcatices

## Response snapshot

Flow:
- Admin adds the customer and the app emails the invite itself (via Resend).
- The customer clicks the link, sets a password and is logged in.
- Admin sees Invited/Active, can Resend the invite, and has Copy link as a backup.

Plan:
1. Set up Resend with a domain (SPF/DKIM/DMARC).
2. Server-side: turn off sign-up and Google.
3. Admin Add customer.
4. Invite token: random, stored hashed, single use, 7 days; resending cancels the old one.
5. Set-password page.
6. Status and Resend in Admin.
7. Audit log and tests.

Asked whether they have a domain, and for approval to build.

## Outcome

- Impact: plan only
- Tests: none
- Files: none
- Next prompts: domain answer + approval
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
