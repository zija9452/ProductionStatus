---
id: 1324
title: Security edge cases simple version
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "security", "explainer"]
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

meri samjh nhi aya he , short me btao blkl short and non tech me

## Response snapshot

Re-explained in very short, non-technical words: the new route uses the same locks (no one sees others' data); the risks are a missed change, an old copy left behind, or a job interrupted mid-way, each with its fix; and the two problems found today (old copy not deleted; important copies could be deleted).

## Outcome

- ✅ Impact: Simplified explanation; no changes.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: approval for step 1
- 🧠 Reflection: lead with the plain version for this user.

## Evaluation notes (flywheel)

- Failure modes observed: previous answer too technical
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
