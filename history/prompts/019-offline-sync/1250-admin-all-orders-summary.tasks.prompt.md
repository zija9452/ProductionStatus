---
id: 1250
title: Admin all orders summary
stage: tasks
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "admin", "search", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
 - specs/019-offline-sync/tasks.md
 - specs/019-offline-sync/data-model.md
tests:
 - none
---

## Prompt

in future there will be 1000+ orders

## Response snapshot

Size is still small: 1,000 orders ≈ 0.3 MB, and search takes milliseconds. Switched Admin to keep a summary of every order for offline search (FR-004a): a new T041a with a /api/sync/orders?since= delta endpoint (request.updated_at exists) and a Dexie `orders` table, with removal by comparing codes. Removed "search beyond 50 online only". Gave a grammar fix.

## Outcome

- ✅ Impact: Admin offline search covers all orders.
- 🧪 Tests: none
- 📁 Files: spec.md, tasks.md, data-model.md
- 🔁 Next prompts: Start T001 (Serwist spike + kiosk tablet test).
- 🧠 Reflection: Applied as a reversible default; told the owner how to undo it.

## Evaluation notes (flywheel)
