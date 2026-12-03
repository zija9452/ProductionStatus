---
id: 1327
title: Actions fast and best practice
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "best-practice"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

mtlb k ab action req meri slow nhi hon gi ? or ye best practice he ?

## Response snapshot

Honest answer: actions no longer queue behind background saving, which was the main cause. Some slowness can remain:
- the trip to Vercel/Neon;
- Neon waking from sleep (first action after idle);
- the local 3100 server being far from the database;
- the page refresh after an action.
Measure on 3100 to confirm.

Best practice:
- yes for Server Actions only for user actions with background reads via GET;
- yes for batching;
- yes for "check before download".
The pg_stat counter is a practical shortcut rather than the textbook way. The textbook way is a dedicated change table/column, or push via the existing Firebase signals. It is fine at this size, and an upgrade path was noted.

Also corrected the previous PHR path (.green not .general).

## Outcome

- ✅ Impact: Expectations set; no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner measures on 3100
- 🧠 Reflection: don't promise "never slow"; name the remaining causes.

## Evaluation notes (flywheel)

- Failure modes observed: wrong PHR path in previous reply
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
