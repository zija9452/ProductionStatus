---
id: 0020
title: Admin notifications scope
stage: general
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["notifications","009","firestore","planning"]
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

admin me koi notification nhi he , k koi msg aye to dikhe us me , koi bhi req aye to ?

## Response snapshot

Explained notifications are feature 009 (not built; only sidebar counts on reload and inbox chips). User chose: Bell + list, and instant updates via Firestore (as in constitution / SPECKIT_COMMANDS.md §10: Neon notification table is source of truth, Firestore only a "go refetch" signal, server writes via Admin SDK, rules read-only). Proposed 009 part 1 on a new branch from 011 via /sp.specify -> plan -> tasks -> implement; needs a Firebase project (web config + service account in .env.local) and two packages (firebase, firebase-admin). Asked user to confirm and provide Firebase keys.

## Outcome

- Impact: awaiting confirmation + Firebase keys
- Tests: none
- Files: none
- Next prompts: /sp.specify 009 notifications (bell)
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
