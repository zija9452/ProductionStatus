---
id: 0030
title: Where to find Firebase app id
stage: general
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["firebase","env"]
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

app id kis nam se hogi json me ?

## Response snapshot

appId is not in the service-account JSON (that only gives client_email, private_key, project_id). It comes from the Web app firebaseConfig: Project settings > General > Your apps > the web app > SDK setup and configuration > Config; looks like 1:123456789012:web:abc123. If no web app is listed, register one with the </> icon.

## Outcome

- Impact: informational
- Tests: none
- Files: none
- Next prompts: fill .env.local
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
