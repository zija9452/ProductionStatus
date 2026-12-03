---
id: 1232
title: Spec offline sync staff accounts
stage: spec
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.specify
labels: ["offline", "sync", "indexeddb", "outbox", "spec"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
 - specs/019-offline-sync/checklists/requirements.md
tests:
 - none
---

## Prompt

ok

(then /sp.specify with the full offline-sync description built from OFFLINE_SYNC_PLAN.md section 2b; owner added mid-turn:)

best practice ko use krte hue krn he

## Response snapshot

Created specs/019-offline-sync/spec.md on main (project convention, no branch), with 6 user stories (P1 stage worker offline, Sync button, every screen offline; P2 conflicts, device privacy; P3 later actions), 30 FRs, 9 measurable success criteria, edge cases, assumptions and out-of-scope. Built in offline-first best practice: idempotent outbox with unique ids, server as final word, retry with growing wait, ordered single-runner sync, persistent storage request, stale-data indicator, update-safe sync entry point, no secrets on the device, cleanup on user change. Quality checklist passed with no clarification markers.

## Outcome

- ✅ Impact: Spec ready for /sp.plan.
- 🧪 Tests: none
- 📁 Files: spec.md, checklists/requirements.md
- 🔁 Next prompts: /sp.plan for 019-offline-sync.
- 🧠 Reflection: "Every screen reads the local copy" for all staff is the biggest cost; the plan must stage it carefully.

## Evaluation notes (flywheel)
