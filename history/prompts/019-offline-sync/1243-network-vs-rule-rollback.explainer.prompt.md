---
id: 1243
title: Network vs rule rollback
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "rollback", "retry", "explainer"]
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

Any problem: both are rolled back. The order returns to the designer with "Needs attention," and they fix it and send again. , kia fix kren ge , complete rollback ho intgernet ki wja se , to internet ane pr again sync ho jayen

## Response snapshot

Explained the two kinds of failure. (1) Internet/server failure: the group is never applied (or is applied and the answer is lost; the op id handles that), it stays waiting and is resent automatically with no human action. This is the common case and is already the design (FR-018). (2) A rule refusal (e.g. "Only 2 pieces are left"): resending gives the same answer, so a person must decide. These are rare. Gave fix examples (edit the pieces, or Remove). Gave a grammar fix.

## Outcome

- ✅ Impact: Clarified; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: "Problem" was ambiguous; separate network failure from rule refusal.

## Evaluation notes (flywheel)
