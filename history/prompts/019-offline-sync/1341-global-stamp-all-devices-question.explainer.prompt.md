---
id: 1341
title: Global stamp all devices question
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "billing", "stamp"]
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

Kyun: "Kuch badla?" wala chhota check, khali device kuch nahi bhejta. Kami: database mein kahin bhi koi badlaav ho
  to sab devices check karte hain. , mtlb admin ne changing ki to sb me check hoga 20 acc me ?

## Response snapshot

Yes. The stamp counts changes in the whole database, so any change by anyone makes every device in use run the list step at its own next 15-minute check (not at once). Hidden or idle devices do nothing.

Each such device:
- makes about 3 list calls (lists, sf-lists, cf-list), getting its own pages' first rows again to compare;
- downloads details only for rows that really changed and that are on its own pages.
So a Printing tablet re-reads its list but downloads nothing new when Admin edits a price.

Possible improvement: a per-page stamp (only that page's own tables or stages), so unrelated changes do not trigger list calls. More work; offered, not done.

## Outcome

- ✅ Impact: Clarified the global stamp's effect.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe per-role stamp
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
