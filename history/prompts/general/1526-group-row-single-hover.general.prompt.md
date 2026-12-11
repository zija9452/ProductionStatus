---
id: 1526
title: Group row single hover
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: free text
labels: ["sidebar","hover","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - tsc, eslint
---

## Prompt

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (100).png" hover diff in administration and v

## Response snapshot

The top-level Administration row lit up in two boxes (name, then a separate ▾ button). For a group the ▾ is now drawn inside the same link row, and the separate button is gone, so hover and the active highlight cover the whole row as one.

## Outcome

- ✅ Impact: one hover box for Administration ▾ (and the plain Admin's Product ▾)
- 🧪 Tests: tsc, eslint pass; not browser-tested
- 📁 Files: AppShell.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: a group needs no separate toggle button

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
