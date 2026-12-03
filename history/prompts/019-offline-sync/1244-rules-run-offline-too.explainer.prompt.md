---
id: 1244
title: Rules run offline too
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "validation", "domain-rules", "explainer"]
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

Rule problem (rare) → a person must decide

- The internet is fine, but the server says "no" because of a rule. For example, "Only 2 pieces are left," because some pieces were shipped meanwhile , so ye rules offline bhi hon ge na ?? ya nhi ??

## Response snapshot

Yes, the same rules run on the tablet before an action is queued (FR-002b; the pure lib/domain functions are shared), but against the tablet's last copy of the data. The server checks again with live data. A refusal can only happen when someone else changed something during the offline period, which the tablet cannot know, so it is rare. Gave the pieces example (tablet saw 10, Shipment shipped 8 meanwhile). Gave a grammar fix.

## Outcome

- ✅ Impact: Clarified; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: "Checked twice: tablet with old data, server with live data" is the key line.

## Evaluation notes (flywheel)
