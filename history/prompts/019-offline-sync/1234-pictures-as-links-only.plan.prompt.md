---
id: 1234
title: Pictures as links only offline
stage: plan
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "pictures", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
 - specs/019-offline-sync/research.md
 - specs/019-offline-sync/plan.md
tests:
 - none
---

## Prompt

ok photos na hon , un ka link hi kr lo , internet ho to hsow krwao , otherwise show kr do k inetrnet connection nhi he ? would it be best ??

## Response snapshot

Agreed that this is best practice. Pictures are kept as links only and never downloaded; a missing picture shows a calm "No internet connection · picture will show when online" box and loads by itself when the internet returns (with fresh links, since links can expire). The service worker never caches images. Updated the spec (US3 scenario 3, FR-005, new FR-005a, assumption), research R11a and plan (SafeImage). Explained that the size question is about the saved screen text, not pictures, so it stays small. Gave a grammar fix.

## Outcome

- ✅ Impact: Picture rule decided and recorded.
- 🧪 Tests: none
- 📁 Files: spec.md, research.md, plan.md
- 🔁 Next prompts: /sp.tasks (optionally /sp.adr first).
- 🧠 Reflection: Expiring signed links mean "retry" must re-fetch the page, not the old URL.

## Evaluation notes (flywheel)
