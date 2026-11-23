---
id: 0028
title: Firebase next steps after project
stage: general
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["firebase","firestore","setup"]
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

bn gya project , ab kia chhaiye he '

## Response snapshot

Next steps inside the new project: 1) Firestore Database > Create database (Standard edition, production mode, asia-south1), 2) Rules: signals read-only, publish, 3) Project settings > Your apps > Web app (no hosting) and copy firebaseConfig, 4) Service accounts > Generate new private key, 5) add the 6 env names to .env.local without pasting values in chat, then tell me so I check names only.

## Outcome

- Impact: user configuring Firebase
- Tests: none
- Files: none
- Next prompts: verify env names, start 009 spec
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
