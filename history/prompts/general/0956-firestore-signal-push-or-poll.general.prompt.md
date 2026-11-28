---
id: 0956
title: Firestore signal push or poll
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "firestore", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (inspected src/lib/realtime/client.ts, src/lib/realtime/signal.ts, src/components/ui/NotificationBell.tsx)
tests:
 - none
---

## Prompt

ye signal hen firestore k , to auto update hota he na , sse he ya polling?

## Response snapshot

Firestore onSnapshot listener: a push over one long-lived connection held by the Firestore SDK (its WebChannel streaming), not SSE and not app polling. Server PATCHes signals/<id> {ts} via REST after the DB commit; open screens listening on that id get it in about a second and run router.refresh (at most once per 2 s). Only data-free "go refetch" signals pass through Firestore; the data comes from Neon. The only polling is a 60 s fallback that reloads the bell's notification list, not the page. Overview does not update on stage moves because they do not write signals/admin; offered to add it.

## Outcome

- ✅ Impact: Clarified realtime mechanism; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user decides on admin signal for stage moves
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
