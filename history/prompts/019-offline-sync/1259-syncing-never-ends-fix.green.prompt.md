---
id: 1259
title: Syncing never ends fix
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "sync-button", "bugfix"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/activity.ts
 - src/lib/offline/details.ts
 - src/components/offline/OfflineSession.tsx
 - tests/unit/offline-activity.test.ts
tests:
 - tests/unit/offline-activity.test.ts (3 passed)
---

## Prompt

last 6 minutess se wo sync hi ho rha he , q ??
"C:\Users\Administrator\Pictures\Screenshots\Screenshot (91).png"

## Response snapshot

Cause: saveAllPages awaited navigator.serviceWorker.ready, which never resolves when no service worker runs (dev server, or before install), so the syncing counter never came down. Fix:
- use getRegistration("/app/") and skip when there is no active SW;
- asSyncing caps any work at 3 minutes;
- each detail load times out at 30 s.
Added unit tests (3 passed). Rebuilt 3100. Told the owner how to pick Offline in the DevTools Network tab (No throttling → Offline).

## Outcome

- ✅ Impact: "Syncing…" always ends.
- 🧪 Tests: 3 unit
- 📁 Files: see list
- 🔁 Next prompts: Owner retests on 3100.
- 🧠 Reflection: Never await a browser promise that may never settle inside a UI state counter.

## Evaluation notes (flywheel)
