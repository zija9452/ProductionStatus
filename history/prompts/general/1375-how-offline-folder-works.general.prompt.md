---
id: 1375
title: How offline folder works
stage: explainer
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read only)
tests:
 - none
---

## Prompt

isi folder me offline mode work kes ekrta he ?

## Response snapshot

Explained src/components/offline in simple Roman Urdu: OfflineProvider (service worker for /app/ pages), OfflineSession (claims device, starts outbox sender, saves all pages in background on open / after sync / on change signal, refreshes data when internet returns), SyncButton (badge of waiting actions, Syncing/Last sync menu, Send again / Remove). Described the full flow: offline actions go to Dexie outbox, runner posts to /api/sync when online, onSynced refreshes page.

## Outcome

- Impact: explanation only, no code change
- Tests: none
- Files: none
- Next prompts: none
- Reflection: user prefers plain words and analogies
