---
id: 1266
title: Offline spinner and last sync fix
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["sync-button", "bugfix", "connectivity"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/offline/SyncButton.tsx
 - src/components/offline/OfflineSession.tsx
tests:
 - temp Playwright check on 3100: offline 13 s + Sync tap → no spinner; Last sync 4:20 PM unchanged (passed)
---

## Prompt

jb offiline hi he , to sync q spin kr rha he ?? or updated me time bhi change ho rha he , jb k offline tha na
(mid-turn) device khud claim kr deti he na ? k online he net connected he ya nhi ?

## Response snapshot

Two bugs fixed:
- The spinner never shows while offline, and a background save stops waiting the moment the device goes offline.
- "Last sync" moves only after the server really answered (probe), on page open and on a Sync tap.

Verified on 3100 with a Playwright check (no spin; time unchanged). Explained connectivity: the device's own online flag only means Wi-Fi is connected, so the app also treats a failed request as offline and asks the server before believing it is online again.

## Outcome

- ✅ Impact: Offline state is shown honestly.
- 🧪 Tests: temp e2e check passed
- 📁 Files: SyncButton.tsx, OfflineSession.tsx
- 🔁 Next prompts: Owner retests; deploy decision.
- 🧠 Reflection: Never infer "synced" from the browser's online flag; require a server answer.

## Evaluation notes (flywheel)
