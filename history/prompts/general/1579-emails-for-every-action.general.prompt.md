---
id: 1579
title: Emails for every action
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","notifications","planning"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - memory/customer-emails-every-action.md
tests:
 - none
---

## Prompt

not just invites , for each and every action we need emails , mockup sent , test print sent , and invoice sent , dispatched with api ofshipment

## Response snapshot

Estimated about 5–8 emails per order (mockup, revisions, test print, invoice, dispatch with tracking), so free Gmail's 500/day covers roughly 60–100 orders a day. Bigger concerns than the count: Gmail may flag a personal account sending many automated mails, and those mails more often land in spam; domain email with SPF/DKIM is more reliable. Recommended: Gmail now behind one send(), switch to Resend + domain via settings when volume or spam is a problem; email failures never block the action. Asked orders/day, whether they own a domain, and whether to start with the four listed emails. Saved the decision to memory.

## Outcome

- ✅ Impact: Scope recorded; provider choice depends on answers.
- 🧪 Tests: none
- 📁 Files: memory file
- 🔁 Next prompts: answers on volume/domain; spec for customer emails
- 🧠 Reflection: this is a new feature; spec it before building.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
