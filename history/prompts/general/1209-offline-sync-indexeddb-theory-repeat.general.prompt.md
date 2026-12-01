---
id: 1209
title: Offline sync IndexedDB theory repeat
stage: explainer
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "indexeddb", "sync", "pwa", "theory"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none (theory only)
---

## Prompt

offline syncing in current APP , using indexdb?? just theory

## Response snapshot

Theory only. Checked src: no service worker or IndexedDB today; all writes go through Server Actions straight to Neon. Explained the 3 parts: service worker (keeps screens), IndexedDB (cached data + outbox of offline actions), sync step (sends outbox in order when online). Key rules: client UUID per action so retries never double-save; server still decides and can reject; show "pending" state. Good fit: tablet work-step marking. Bad fit: shipments, admin, anything needing live stock numbers. Gaps: Server Actions/Components need network, sessions expire, attendance gate can't be checked offline, iOS has no Background Sync. Suggest starting with one tablet screen.

## Outcome

- Impact: explained offline-sync design for the current app.
- Tests: none.
- Files: none changed.
- Next prompts: decide whether to build it and for which screen.
- Reflection: same question as PHR 1208; answer kept consistent.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
