---
id: 1331
title: Logout offline data question
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "privacy", "logout"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none (existing e2e offline-sync.spec.ts covers the wipe)
---

## Prompt

logot krne pr offline data rehta he browser me ?

## Response snapshot

No. On Log out, forgetAccount (src/lib/offline/owner.ts) deletes:
- this account's pending actions (after the warning);
- owner meta;
- saved details, forms and order summaries;
- the "pages" cache.
The e2e offline-sync.spec.ts:236-245 checks all of these are empty.

What stays:
- app files (JS/CSS/logo, not personal);
- the browser's own cache of pictures already viewed;
- another account's locked waiting actions.
If someone never presses Log out (tab closed or session expired), the data stays until the next login: a different account wipes it, the same account keeps it.

## Outcome

- ✅ Impact: Question answered from code and existing test.
- 🧪 Tests: none run
- 📁 Files: none
- 🔁 Next prompts: maybe wipe on session expiry / clear picture cache
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
