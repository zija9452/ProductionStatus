---
id: 1239
title: Actions indexed in order
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "ordering", "explainer"]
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

On screen this is all fine. The question is only about what happens later on the server, because while offline both actions wait together in the pending list. why they wait together , actions index hoga na , k pehle ye hua tha to server pr ye jaye ga, or phr ye

## Response snapshot

Confirmed that the owner is right. "Wait together" only meant that both sit in the list while there is no internet. Each action gets a sequence number (seq 1, 2, 3) and is sent in that order. Online, each action is sent at once, so a queue barely forms. Gave a grammar fix.

## Outcome

- ✅ Impact: Clarified; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: "Wait together" sounded like a batch; say "both in the list, numbered".

## Evaluation notes (flywheel)
