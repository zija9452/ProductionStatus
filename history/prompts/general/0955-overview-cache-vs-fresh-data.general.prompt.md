---
id: 0955
title: Overview cache vs fresh data
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cacheComponents", "realtime", "fabric-use"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (inspected NotificationBell.tsx, notifications.ts, workflow.ts)
tests:
 - none
---

## Prompt

perfect , or cache ho jata he thk he , printing ne req agy brha di , or yhn cache wala hi dikhe ga ya refresh hoga data ?

## Response snapshot

Explained: the hidden cached page keeps only the screen/state; opening Overview from the menu fetches fresh server data (dynamic page, Consumed refetches when the page shows again), and a refresh is always fresh. But while Admin stays on Overview, a Printing/Transfer completion does not update it: Admin's pages auto-refresh only on the "admin" realtime signal, which stage moves do not send (only moves that reach Admin). Offered to send the admin signal on Printing/Transfer/Cutting completion (page refreshes at most once per 2 s).

## Outcome

- ✅ Impact: Clarified freshness; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user decides on live update
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
