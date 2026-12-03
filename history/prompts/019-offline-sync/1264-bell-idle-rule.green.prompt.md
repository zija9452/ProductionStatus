---
id: 1264
title: Bell idle rule
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["neon", "db-load", "notifications", "idle"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/idle.ts
 - src/components/ui/NotificationBell.tsx
 - src/components/offline/OfflineSession.tsx
 - tests/unit/idle.test.ts
tests:
 - tests/unit/idle.test.ts (2 passed)
 - npm test (full)
---

## Prompt

The notification bell (Admin, Incharge, and others) checks the server every 5 minutes. If an Admin PC stays open all night, that alone keeps the database awake. Shall I give the bell the same rule (no checks when nobody has used the device for 15 minutes)? yes

## Response snapshot

Added a shared idle helper (src/lib/idle.ts: isIdle after 15 minutes without pointer/key/touch/wheel/visibility, plus whenActive that runs deferred work once on the next use). The bell's 5-minute poll is skipped when idle; live-signal reloads on an idle device wait and catch up on the next touch. OfflineSession uses the same helper. Unit tests added.

## Outcome

- ✅ Impact: Idle PCs/tablets no longer keep Neon awake; nothing missed when someone returns.
- 🧪 Tests: idle unit tests; full unit suite
- 📁 Files: see list
- 🔁 Next prompts: Owner retests; deploy decision.
- 🧠 Reflection: Defer, don't drop: whenActive keeps updates correct for idle devices.

## Evaluation notes (flywheel)
