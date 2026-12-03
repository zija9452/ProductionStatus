---
id: 1267
title: Offline page Go back
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "ui"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/~offline/page.tsx
 - src/app/~offline/OfflineActions.tsx
tests:
 - temp Playwright: offline → Administration → fallback → Go back → saved queue opens (passed)
---

## Prompt

No internet connection
This page is not saved on this device yet. Connect once to download your work; it will then open without internet too. , thats great back jane ka button bhi do na

## Response snapshot

Added "← Go back" (history back, else /app with a full load so the SW answers from the saved copy) and "Try again" (reload) to the offline page. Verified offline on 3100 with a screenshot; Go back returns to the saved queue.

## Outcome

- ✅ Impact: The offline page is no longer a dead end.
- 🧪 Tests: temp e2e passed
- 📁 Files: see list
- 🔁 Next prompts: Owner retests; deploy decision.
- 🧠 Reflection: Every fallback screen needs a way out.

## Evaluation notes (flywheel)
