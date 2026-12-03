---
id: 1236
title: Later phases explained
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "phasing", "explainer"]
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

Later phases: shortfall, fabric use, designer actions, and uploads last, what is that ?

## Response snapshot

Explained that phase 1 makes only Complete work offline, and other buttons say "Needs internet". Later phases make more buttons work offline one at a time: shortfall report, fabric use, designer/checker/incharge actions, then uploads. Each needs its own server checks, conflict rules and tests. Uploads go last because files are big and print files go to the office share. Asked which actions matter most offline. Gave a grammar fix.

## Outcome

- ✅ Impact: Phasing explained.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Owner ranks later-phase actions; /sp.tasks.
- 🧠 Reflection: Use the owner's own screen names in examples.

## Evaluation notes (flywheel)
