---
id: 1179
title: FedEx welcome connect existing account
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
 - history/prompts/general/1179-fedex-welcome-connect-existing-account.general.prompt.md
tests:
 - none
---

## Prompt

<pasted_content>
Contact details
Account details
Complete
Welcome to FedEx, jns!
What would you like to do now?

Set up your account
Ship right away with billing already set up
Unlock your discounted rates
Avoid extra charges on duties and taxes

Connect your existing account
Use your existing FedEx account to ship online
Sync all your account information instantly

Track shipments
Go straight to tracking
Complete your account setup anytime you're ready


Continue
Our Company
About FedEx
Investor Relations
Careers
International Holiday Schedule
Conditions of Carriage
Binding Corporate Rules
MEISA Newsroom
New Customer
Open an Account
More From FedEx
Fuel Surcharges
Resources
FedEx Locations
Language
Pakistan
</pasted_content>

## Response snapshot

Explained the three options on the fedex.com welcome page. Recommended "Connect your existing account" (company already ships, so use its 9-digit account number). Warned against "Set up your account" (opens a NEW billed account — not needed, admin's decision). "Track shipments" skips setup and links nothing. If the account number isn't in hand yet, pick "Track shipments" or close; setup can be completed later from My Profile → Accounts & Payments.

## Outcome

- ✅ Impact: User picks the right option and avoids opening a new FedEx account.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: enter account number, share validation screen
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
