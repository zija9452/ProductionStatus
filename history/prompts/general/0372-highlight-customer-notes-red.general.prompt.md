---
id: 0372
title: Highlight customer notes red
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","panel","notes"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - package.json
tests:
 - tsc + eslint clean
---

## Prompt

customer notes ko thora highlight kro jese ring ghnte ka icon red me or text note ka red me

## Response snapshot

Staff side panel "Customer notes": FaBullhorn (react-icons, new dependency per owner) red + bold red text, gap-1 when a note exists; "–" stays plain.

## Outcome

- ✅ Impact: customer notes stand out
- 🧪 Tests: tsc + eslint clean
- 📁 Files: WorkList.tsx
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
