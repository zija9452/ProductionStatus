---
id: 1208
title: Offline sync IndexedDB theory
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

Theory only, no code. Yes, it is possible: a service worker (Serwist) keeps the app's screens; IndexedDB (via Dexie) keeps the last-seen data plus an "outbox" of actions done offline; when back online the outbox is sent to the server in order. Every action carries a client-made UUID so a retry is never saved twice. The server still decides: if the action is no longer valid (e.g. more pieces than ready), it is rejected and the tablet shows why. Good fit: production tablets marking work steps. Bad fit: shipments/tracking, admin, customer portal (need live data). Gaps for this app: Server Actions and Server Components need the network, so offline screens must read from IndexedDB on the client; sessions can expire offline; iOS Safari has no Background Sync (use the "online" event instead). Suggested: start with one screen (tablet work marking) if wanted.

## Outcome

- Impact: explained offline-sync design for the current Next.js app.
- Tests: none.
- Files: none changed.
- Next prompts: decide whether to build it, and for which screen.
- Reflection: the hard part is conflicts and duplicate saves, not IndexedDB itself.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
