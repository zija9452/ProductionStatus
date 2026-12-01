---
id: 1173
title: Sandbox account auto assigned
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
 - history/prompts/general/1173-sandbox-account-auto-assigned.general.prompt.md
tests:
 - none
---

## Prompt

mene project bnaty hue koi acc link nhi kia tha , kon sa project ?

## Response snapshot

Confirmed the user did not link any account: on 2026-11-30 the project was made on developer.fedex.com with the user's own login, product "Basic Integrated Visibility", country Pakistan, and FedEx itself auto-assigned sandbox test account 740980114 (per FEDEX_TRACKING_PLAN.md). Linking a real account only happens at "Request Production Keys", which was not done. Explained that the admin should make a fresh project under the company login instead, and our test project stays only for development.

## Outcome

- ✅ Impact: User understands no real account was linked and which project is meant.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: admin creates production project
- 🧠 Reflection: Project name not recorded in plan file; told user where to see it.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
