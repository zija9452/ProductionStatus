---
id: 1517
title: Proxy keeps customers out of staff
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["access","proxy","security"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/proxy.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (871 pass)
---

## Prompt

mtlb hr hi page ko proxy me hona chahiye na ? ta k koi customer admin me na aye

(Follow-up) kia mtlb ? kia hua he ?

## Response snapshot

Explained: every staff page and action was already checked on the server (no customer could see or change staff data); only the empty loading screen could flash. Added to src/proxy.ts for all GET page visits: read the session once (signed cookie cache, rarely the DB); customers (non-staff email) on /app go to /portal/status, staff on /portal go to /app; plain Admin on Billing/Administration (not Product) go to /app/overview. Page guards stay as the real check.

## Outcome

- ✅ Impact: Wrong-area visits are turned away before any page shows.
- 🧪 Tests: tsc, eslint, unit tests pass; not browser-tested.
- 📁 Files: proxy.ts
- 🔁 Next prompts: none
- 🧠 Reflection: Explain in plain words when the user asks "what happened".

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
