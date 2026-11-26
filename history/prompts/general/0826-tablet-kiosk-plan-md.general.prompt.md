---
id: 0826
title: Tablet kiosk plan md
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","tablet","plan","testing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - TABLET_KIOSK_PLAN.md
 - PROGRESS.md
tests:
 - none
---

## Prompt

ok ye sb .md bna kr plan dal do , testing kren ge step by step

## Response snapshot

Wrote TABLET_KIOSK_PLAN.md (Roman Urdu, like PROGRESS) with eight parts:
1. the tablet-to-account table (10 tablets, the upload ones marked);
2. what is done in the app and what is left (commit, deploy, sign in again);
3. preparation checklist;
4. ManageEngine console steps 1–6;
5. testing on one tablet first, with tests T1–T10 and the decision after (route B if upload fails);
6. the rollout table for the other tablets;
7. daily owner tasks (pause/resume, recovery key, lost tablet);
8. backup options.
Sources are at the end. Added pending item 12 in PROGRESS.md pointing to it.

## Outcome

- ✅ Impact: one plan to test step by step.
- 🧪 Tests: none
- 📁 Files: TABLET_KIOSK_PLAN.md, PROGRESS.md
- 🔁 Next prompts: commit + deploy, then Step 1.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
