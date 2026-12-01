---
id: 1171
title: Which FedEx account is this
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
 - history/prompts/general/1171-which-fedex-account-is-this.general.prompt.md
tests:
 - none
---

## Prompt

shipping account kon sa jo hm ne frdex k liye pd acc bna rhe the , kon sa cc he ye ?

## Response snapshot

Explained from FEDEX_TRACKING_PLAN.md: the account is the FedEx sandbox (test) account 740980114, given automatically by FedEx for the developer.fedex.com project made with the user's own login (country Pakistan, product "Basic Integrated Visibility"). It is not a real shipping account: no shipping, no billing, only for testing tracking with mock numbers. Production keys must later come from the company's own FedEx account via its admin.

## Outcome

- ✅ Impact: User knows which FedEx account is in use and that it is test-only.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: put sandbox keys in .env.local; start tracking build
- 🧠 Reflection: Answer came straight from the plan file; no guessing needed.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
