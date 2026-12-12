---
id: 1571
title: How email setup works
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","gmail","resend","explainer"]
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

email ka set up kese hoga ?? mtlb is k liye kia krna he ? kisi third party app ki need?

## Response snapshot

Two ways:
- (A) Gmail with an App password: no third-party service, only the free nodemailer library in the code. The user turns on 2-step verification, creates an App password and puts GMAIL_USER and GMAIL_APP_PASSWORD in .env.local and Vercel. About 500 emails a day.
- (B) Resend plus their own domain: a third-party service with DNS records, for later.

Recommended A now.

## Outcome

- Impact: explainer
- Tests: none
- Files: none
- Next prompts: approve Gmail setup
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
