---
id: 0758
title: Customer login redesign plan
stage: plan
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["auth", "login", "ux", "security", "plan"]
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

ok , ye jo customer ka login page he ise more advanced kro , or zyada , kafi professionala and advanced ho k real wrold me jaye ga ye , kese kia kro ge ?

## Response snapshot

Reviewed /login (AuthFrame: centred 380px column, logo, Google button, sign-up default, link toggle, plain fields, no per-field errors, no show-password, no busy text). Proposed: split layout (brand panel + form card, single column on phones), Log in / Create account tabs, show/hide password, Caps Lock hint, password strength and rules, per-field errors, busy states, terms/privacy and WhatsApp help, footer, accessibility; same frame for reset / verify / complete-profile. Security already has rate limiting and email verification; optional additions (Turnstile bot check, breached-password check) need outside services and owner approval. Asked 4 decisions before building.

## Outcome

- ✅ Impact: plan given; no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner answers the 4 questions.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
