---
id: 0624
title: Inbox bar under phone nav
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["mobile", "navbar", "z-index"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - npx tsc --noEmit
---

## Prompt

inbox nav k neeche se jaye na , uper se nhi

## Response snapshot

The page top bar (INBOX) and the sticky phone header were both z-30; the page bar comes later in the DOM, so on
scroll it went over the header. Added `phone:z-20` to the page bar in AppShell.tsx so it scrolls under the header.

## Outcome

- ✅ Impact: on phones the INBOX bar slides under the top nav
- 🧪 Tests: tsc
- 📁 Files: src/components/ui/AppShell.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
