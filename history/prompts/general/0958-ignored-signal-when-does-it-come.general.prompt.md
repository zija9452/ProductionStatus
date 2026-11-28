---
id: 0958
title: Ignored signal when does it come
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "bug", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (src/components/ui/NotificationBell.tsx onChange cited)
tests:
 - none
---

## Prompt

1 signal k b dusra signal ignore hota he to wo kb ata he ?

## Response snapshot

Honest answer: it is not queued. A second signal within 2 s only reloads the bell list; the page refresh is dropped. If the second change was saved after the first refresh had read the data, the screen stays stale until the next signal, a navigation or a manual refresh (the bell count is right, the page is not). Proposed fix: a trailing refresh — a signal inside the 2 s window schedules one refresh at the end of the window instead of being dropped (still at most one per 2 s). Offered to apply it.

## Outcome

- ✅ Impact: Gap identified in realtime throttle; fix proposed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user approves trailing refresh
- 🧠 Reflection: earlier explanation glossed over the dropped refresh

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): trailing-edge throttle
