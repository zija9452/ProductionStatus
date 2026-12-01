---
id: 1178
title: Find FedEx 9 digit account number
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
 - history/prompts/general/1178-find-fedex-9-digit-account-number.general.prompt.md
tests:
 - none
---

## Prompt

<pasted_content>
Connecting FedEx Admin to your account
In order to connect FedEx Admin to your account we need to go through a few validation steps to make sure no unauthorized users can connect.
Please provide the required information to proceed.

FedEx account number to connect to*
9-digit FedEx account number

By continuing, I understand that certain information related to my FedEx user profile may be shared with other users on this account for verification, notification, and access purposes.

Continue
</pasted_content>

 , where to finf this?

## Response snapshot

Explained the screen asks for the company's real 9-digit FedEx account number (not sandbox 740980114) and will then ask validation details. Where to find it: FedEx invoice/bill ("Account Number"), airway bill/shipping receipt (Account No. / Bill Sender / Payer account), FedEx welcome email or letter from account opening, company accounts/finance team who pays FedEx bills, or FedEx Pakistan customer service / sales rep (with company name, address, NTN). Warned: if the airway bill shows an agent's account, that is not the company's; don't use it. Next validation step likely asks invoice/billing details, so keep a recent invoice at hand.

## Outcome

- ✅ Impact: User knows where to get the account number.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: next validation screen
- 🧠 Reflection: Exact validation fields after Continue unknown; asked for screenshot.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
