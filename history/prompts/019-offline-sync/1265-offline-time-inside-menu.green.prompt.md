---
id: 1265
title: Offline time inside menu
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["sync-button", "ui", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/offline/SyncButton.tsx
 - specs/019-offline-sync/spec.md
tests:
 - none (type/lint clean)
---

## Prompt

offline updated time , to tablet pr time na aye na abhir , andar ajaye ga , kafi he na wo

## Response snapshot

Top bar now shows only "Offline" when offline (all screen sizes); the time moved into the Sync menu: "Last sync: 20 minutes ago (10:20 AM)". Updated FR-008 to match the owner's decision.

## Outcome

- ✅ Impact: Cleaner top bar on tablets.
- 🧪 Tests: none
- 📁 Files: SyncButton.tsx, spec.md
- 🔁 Next prompts: Rebuild 3100 when the owner next tests.
- 🧠 Reflection: Small UI decision recorded in the spec so later checks agree.

## Evaluation notes (flywheel)
