---
id: 0978
title: Delete refusal OK only
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["alerts", "delete", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/alerts.ts
tests:
 - tsc, eslint
---

## Prompt

Are you sure?
Polyzone 160 GSM will be deleted. You won't be able to revert this!
Polyzone 160 GSM is used on orders, so it can't be deleted. Hide it instead.
Yes, delete it!
Cancel

 is pr ok ka aye na butotn bs

## Response snapshot

confirmDelete now closes the "Are you sure?" popup when the server refuses and shows a new "Can't delete" error popup with the reason and only an OK button (also for a network error). Applies to every Delete button that uses confirmDelete.

## Outcome

- ✅ Impact: Refusal shows with just OK
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
