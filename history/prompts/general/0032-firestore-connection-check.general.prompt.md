---
id: 0032
title: Firestore connection check
stage: general
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["firebase","firestore","env","verification"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (check script kept in session scratchpad)
tests:
 - scratchpad fs-check.mjs (no packages): service account login OK, server write signals/_ping OK, unauthenticated read OK, unauthenticated write 403
---

## Prompt

ok hogya , dekho ho rh he connect , sb vals dal di hen

## Response snapshot

Confirmed all 6 Firebase names are set in .env.local (values not shown) and .env.local is git-ignored. Ran a no-package Node check over Firestore REST: service-account token OK, server writes signals/_ping OK, browser-style read OK, browser-style write blocked 403, so keys and rules are correct.

## Outcome

- Impact: Firestore ready for 009 bell
- Tests: 4/4 checks passed
- Files: none in repo
- Next prompts: /sp.specify 009 Admin bell
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
