---
id: 1262
title: How long offline data stays
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "storage", "localhost", "explainer"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

browser me kitni der save rehta he offline data ? jb tk hm browser bnd nhi kr dety hen ? or ye 3100 or 3000 ye localhsit ki hen ?

## Response snapshot

Offline data (IndexedDB + Cache Storage) survives closing the browser and restarting the device. It is not time-limited. It is removed on sign-out, when another user signs in, when site data is cleared, when an Incognito window closes, or (rarely) when the browser evicts it under storage pressure (persist requested). Details older than a day are refreshed. 3000 = dev server, 3100 = production build for testing; both run only on this PC. The tablet needs a deploy to Vercel.

## Outcome

- ✅ Impact: Question answered; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Deploy decision for the tablet test.
- 🧠 Reflection: Clarify environments to avoid testing on the wrong server.

## Evaluation notes (flywheel)
