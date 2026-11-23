---
id: 0001
title: Shortfall edge cases and tables
stage: misc
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 008-shortfalls
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["shortfalls", "clarify", "schema"]
links:
  spec: specs/008-shortfalls/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/008-shortfalls/spec.md
 - specs/008-shortfalls/tasks.md
 - src/lib/domain/shortfall.ts
 - src/lib/db/schema/shortfall.ts
 - src/lib/db/schema/index.ts
 - drizzle/0010_slim_karnak.sql
 - tests/unit/shortfall.test.ts
tests:
 - tests/unit/shortfall.test.ts (20 passing; unit suite 167 passing)
---

## Prompt

yr isi me section 7 or eight chl rha tha us k question edge cases pucho or whi se stRt kr do

## Response snapshot

Asked the pending edge-case questions. Answers: Admin cancel with required note; only the same piece's quantity in an
open shortfall is blocked (other shirts/parts/remaining qty allowed); no Back inside a shortfall — a new mistake becomes
a child shortfall of it, pieces leave the parent and the rest move on; a child merges with its open parent first, else
the order; mistake-person chips from real staff (Designing → Filing Designers). Wrote these into spec Clarifications,
added availableGroups / groupsOf / remainingPieces / mergeTarget / validateCancel with tests, added shortfall,
shortfall_piece, shortfall_history tables + shortfall_code_seq (migration 0010 applied to dev Neon).

## Outcome

- ✅ Impact: T001, T002 done; edge cases settled
- 🧪 Tests: unit 167/167 pass, tsc and eslint clean
- 📁 Files: see list
- 🔁 Next prompts: T003 server report/move/merge/cancel
- 🧠 Reflection: user's answer to "Back" changed the design to child shortfalls

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
