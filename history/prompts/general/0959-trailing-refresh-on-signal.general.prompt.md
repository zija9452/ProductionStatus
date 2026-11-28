---
id: 0959
title: Trailing refresh on signal
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/NotificationBell.tsx
tests:
 - tsc, eslint
---

## Prompt

ok kr do ,lekin ye tm notification ka bta rhe the ya pae ka ??

## Response snapshot

Clarified: the listener lives in the bell component, but on a signal it does two things — reloads the bell list (never skipped) and router.refresh() of the whole page (the one that was dropped). Implemented a trailing refresh: a signal inside the 2 s window schedules one refresh when the window ends (one pending at a time, cleared on unmount); still at most one page refresh per 2 s. tsc and lint clean; not tested in the browser.

## Outcome

- ✅ Impact: A second change within 2 s now reaches the page
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: optional admin signal on stage moves
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
