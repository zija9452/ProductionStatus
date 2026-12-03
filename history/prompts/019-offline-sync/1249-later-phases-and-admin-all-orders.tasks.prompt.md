---
id: 1249
title: Later phases and admin all orders
stage: tasks
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "scope", "admin", "search", "tasks"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
 - specs/019-offline-sync/tasks.md
 - specs/019-offline-sync/plan.md
 - specs/019-offline-sync/data-model.md
tests:
 - none
---

## Prompt

c

Designer: Submit, asking a confirmation, revisions
- Checker: Checked / Send to Incharge
- Incharge: Assign, Send on
- Admin: approve, forward, create orders, Administration settings
- Fabric use, Shipment (creating shipments), chat messages
- Uploads: photos and files (last)
- Admin search beyond the first 50 offline

 ye bhi kro

(mid-turn) and admn all orders store kr skta he ?? ya slow rhe ga ??
(mid-turn) and edge cases btao is k

## Response snapshot

Applied the analysis fixes:
- I1: FR-007 reworded.
- M2: superseded note on the spec input.
- M3: Dexie `forms` table added to the data model.
- M4: backoff resets on reconnect.
- M6: "keep typing" check added to T044.
- L1: new files listed in the plan.
- L2: SerwistProvider moved into OfflineProvider.
- K1: T001 must test on the real kiosk tablet.

Asked 3 questions. Owner chose: Administration settings online only; Admin search first 50 only; New order offline with "code after sync". Added US6 phases 9–16 (T055–T062) to spec and tasks; 62 tasks total.

On "can Admin store all orders": counted the DB (read-only): 164 open + 8 closed orders, ~50 kB of row data. Storing a summary of every order is small and fast (estimate ~3 MB per 10,000 orders, search in milliseconds). Listed edge cases: first download, deleted orders, stale data, growth, details not saved, user change, schema change, change detection. Asked whether to switch from "first 50" to "all orders summary".

## Outcome

- ✅ Impact: Scope extended; analysis fixes applied; one decision re-opened by the owner.
- 🧪 Tests: none
- 📁 Files: spec.md, tasks.md, plan.md, data-model.md
- 🔁 Next prompts: Owner decides all-orders summary; start T001.
- 🧠 Reflection: Real counts from the DB make the size answer concrete.

## Evaluation notes (flywheel)
