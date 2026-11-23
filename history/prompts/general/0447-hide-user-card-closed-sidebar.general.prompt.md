---
id: 0447
title: Hide user letter on closed sidebar
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["sidebar", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

usi depart ka forst letter bh na aye

## Response snapshot

The sidebar's user card (the round first-letter badge with the name / line) is now hidden entirely on the closed (icons-only) sidebar; on the open sidebar it is unchanged.

## Outcome

- ✅ Impact: closed sidebar shows only ☰ and the menu icons
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/ui/AppShell.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: the name was only a hover tooltip there anyway

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
