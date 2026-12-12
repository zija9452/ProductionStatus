---
id: 1573
title: Gmail connect process
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","gmail","nodemailer","setup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1573-gmail-connect-process.general.prompt.md
tests:
 - none
---

## Prompt

email/gmail connect process?

## Response snapshot

Explained the agreed Gmail App password plan in plain steps: owner turns on 2-Step Verification, creates an App password at myaccount.google.com/apppasswords, adds GMAIL_USER and GMAIL_APP_PASSWORD to .env.local and Vercel (never in chat); then I add nodemailer, switch send() in src/lib/auth/emails.ts to Gmail SMTP, update env.ts/.env.example and the invite "emailed" flag. Checked: no GMAIL_ lines in .env.local yet; no code started. Asked whether to start the code part now.

## Outcome

- ✅ Impact: Owner has the step list; code waits for go-ahead.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: build Gmail sending
- 🧠 Reflection: Plan came from saved memory; verified current code state first.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
