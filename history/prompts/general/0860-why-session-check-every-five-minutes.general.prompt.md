---
id: 0860
title: Why session check every five minutes
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: chat
labels: ["auth", "session", "explainer"]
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

mtlb hr 5 mint bd db ko call jati he login ki ??? q ?

## Response snapshot

Clarified: no timer; the session check runs only when the user opens a page and the cookie's copy is older than 5 minutes. Idle users cause no calls. Why: the cookie cannot know if the session was deleted elsewhere (logout, password reset, 30-day expiry), so the DB is the source of truth. The user-status check (disable) still runs on every page via getUser; cookieCache only saves the session-table lookup.

## Outcome

- ✅ Impact: explanation only; no code changed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
