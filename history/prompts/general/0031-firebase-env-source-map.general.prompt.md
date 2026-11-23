---
id: 0031
title: Firebase env source map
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

aby jo jahn se lena he , wo btao , or sahi nam bhi k json me kis nam se he or web app pr kahn pr he

## Response snapshot

Table mapping each env var to its source and exact key: apiKey, authDomain, projectId, appId from Web app firebaseConfig (Project settings > General > Your apps > Config); client_email and private_key from the service-account JSON (Project settings > Service accounts > Generate new private key). Showed a filled-in .env.local shape with fake values.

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
