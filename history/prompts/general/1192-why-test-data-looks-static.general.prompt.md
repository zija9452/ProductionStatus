---
id: 1192
title: Why test data looks static
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex", "sandbox"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1192-why-test-data-looks-static.general.prompt.md
tests:
 - none
---

## Prompt

yr lekin ye static q krrhe ho , test data nhi aye ga kia ? directly , in short

## Response snapshot

Not static in our app: every page open calls FedEx live. FedEx sandbox itself only returns canned old data (any number). Real live status for real boxes only with production keys; then the same code shows real data directly, nothing to change.

## Outcome

- ✅ Impact: clarified
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: production keys
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
