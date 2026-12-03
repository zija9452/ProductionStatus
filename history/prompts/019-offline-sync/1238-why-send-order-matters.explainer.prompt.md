---
id: 1238
title: Why send order matters
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "shortfall", "ordering", "explainer"]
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

 Order matters: if the worker reports a shortfall and then completes the order, they're sent in that same order. ui to update ho jaye gi na ?? usi ki to same kese kre ga do , possible hi nhi hoga , us ki ui to change hogi na

## Response snapshot

Confirmed that the UI updates at once: after Complete the order leaves the list, so "Complete then shortfall" is impossible. The normal flow "report shortfall, then Complete" is possible, and both actions wait in the queue together. The server must receive them in that order, because reportShortfall needs the order still at the stage (shortfalls.ts:159). If Complete arrived first, the shortfall would be refused. Explained with an envelope analogy. Gave a grammar fix.

## Outcome

- ✅ Impact: Clarified; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: Explain the server-side reason with the code rule.

## Evaluation notes (flywheel)
