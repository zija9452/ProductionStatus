---
id: 0773
title: Paper calc on server
stage: plan
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["printing-paper", "performance", "plan"]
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

ek baat: is me hr hi req server pr hogi na , ya sorf baray orders me ?

## Response snapshot

Every order, not only big ones. One path means the same answer everywhere and nothing heavy in the phone browser. The server sends only the metres with each row. The layout picture's positions are fetched when the side panel opens. Small orders take milliseconds, so there is no cost to doing all of them on the server.

## Outcome

- ✅ Impact: design clarified; awaiting go-ahead.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: "ok" → build.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
