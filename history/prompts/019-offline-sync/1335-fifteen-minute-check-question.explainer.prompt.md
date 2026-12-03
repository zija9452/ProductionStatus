---
id: 1335
title: Fifteen minute check question
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "billing"]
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

or hr 15 mints bd bhi sync chlta rhe ga ?

## Response snapshot

Yes, every 15 minutes, but only while:
- the tab is shown;
- someone used the device in the last 15 minutes.
Most runs are just the one small "anything changed?" call; a download happens only when something changed. A hidden tab, a minimised browser or an untouched device sends nothing.

The user's own offline actions are sent at once when the net is back; they do not wait for the 15 minutes.

## Outcome

- ✅ Impact: Clarified the 15-minute background check.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
