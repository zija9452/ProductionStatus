---
id: 1575
title: No-password login shows verify screen
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invite","login","email-verification"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - manual signInEmail check for bigkid@123.com (403 noPassword)
---

## Prompt

Check your email
We sent a verification link to bigkid@123.com. Click it to open your portal.
Development: email is not set up yet, so here is the link that was emailed: Verify nowbina pass set kiye open nhi hua acc ?aesa hi he ?? or ye aya jb mene dev mode se uper bne acc se login kia diect , kia mtlb

## Response snapshot

Confirmed by design: an Admin-added customer has no password, so they cannot log in until they set one with the invite link (which also marks the email verified). DB: bigkid@123.com has no credential account, email_verified false. A direct signInEmail now returns 403 "You haven't set a password yet…", which the login form shows as an error and does not send to /verify-email. Explained that the "Check your email" screen likely came from an older page or saved cookie, and that its dev "Verify now" link is actually the latest email to that address (the invite link). No code changed.

## Outcome

- ✅ Impact: Explained; no change needed unless it reproduces.
- 🧪 Tests: manual sign-in check
- 📁 Files: none
- 🔁 Next prompts: retry login; set password via invite
- 🧠 Reflection: dev-link picks the latest mail of any kind, so its label can mislead.

## Evaluation notes (flywheel)

- Failure modes observed: verify screen label shows "Verify now" for an invite link
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): label dev link by mail subject
