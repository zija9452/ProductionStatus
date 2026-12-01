---
id: 1177
title: FedEx profile accounts and payments
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1177-fedex-profile-accounts-payments.general.prompt.md
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG

## Response snapshot

Screenshot: fedex.com My Profile → Login & Security page (left menu: Overview, Login & Security, Contact Information, Accounts & Payments, Shipping Administration, Preferences). Told the user this is the right place but the wrong tab: click "ACCOUNTS & PAYMENTS" to see linked shipping account numbers. Noted the signed-in login looks like the developer login, not the company admin's; the check must be done with the login the company ships with. Explained what each result means (number shown → use it; empty → not linked online; check invoice or call FedEx).

## Outcome

- ✅ Impact: User knows which tab to open and which login to use.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: screenshot of Accounts & Payments
- 🧠 Reflection: Did not repeat the login email from the screenshot in the reply.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
