---
id: 1374
title: Remove 15 minute offline timer
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline","sync"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/offline/OfflineSession.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx eslint on changed file (clean)
---

## Prompt

15 mints wali hta do ab , qk wo unnecessary ho gya he ab

## Response snapshot

Removed the 15-minute background save timer from OfflineSession; saving now runs on app open, after the device's own sync, on internet-back/Sync tap, and on Firebase change signals (from 1373). Comments updated. Noted the risk: a change that rings no signal (or Firebase not configured) is only saved on next open/sync. Typecheck and lint clean; not committed.

## Outcome

- ✅ Impact: fewer background requests; freshness depends on change signals
- 🧪 Tests: tsc + eslint clean
- 📁 Files: OfflineSession.tsx
- 🔁 Next prompts: commit; device test
- 🧠 Reflection: daily full check (FULL_CHECK_MS) now only applies on open/signal
