---
id: 1217
title: Offline flow no panic requirement
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "sync", "indexeddb", "optimistic-ui", "tablets"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - OFFLINE_SYNC_PLAN.md
tests:
 - none
---

## Prompt

we will build this logic , but the plan is not clear now , and the flow will ,: if the internet gone in pd side so employees dont panic that screen show internet error , the flow from their side should remain same as durig the internet. without internet screens are being shown and they can do normal work and ofc without internet the req won't gone on server , and the pending req will be stored in ndex db or offline db, but the screen will be shown updated ui ,

## Response snapshot

Explained the flow with a notebook analogy: the tablet keeps its own copy of the list, Complete updates the screen at once and puts the request in the IndexedDB outbox, and the outbox is sent when the internet is back. No error screen; only the Sync button count shows. Server rejections (order already moved) must still be shown calmly. Added section 2b "Owner flow" to OFFLINE_SYNC_PLAN.md with 3 open questions: which PD screens, which actions, and approach A (separate offline page) vs B (local-first stage page, recommended). Gave a grammar fix.

## Outcome

- ✅ Impact: Plan updated with the owner's flow; waiting for answers.
- 🧪 Tests: none
- 📁 Files: OFFLINE_SYNC_PLAN.md
- 🔁 Next prompts: Owner answers the 3 questions, then tasks.
- 🧠 Reflection: The owner wants a true local-first screen, not an "offline page".

## Evaluation notes (flywheel)
