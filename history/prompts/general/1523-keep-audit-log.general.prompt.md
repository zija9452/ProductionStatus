---
id: 1523
title: Keep audit log, sessions only
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: free text
labels: ["cleanup","audit","sessions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/maintenance/log-cleanup.ts
 - src/lib/auth/auth.ts
tests:
 - tsc, eslint
---

## Prompt

 Audit log entries older than 15 days (who changed a style, │ Order history: every stage, move and note on        │
│  user, fabric…) ye na ho delte

## Response snapshot

The 15-day cleanup no longer deletes the audit log; it only deletes sessions unused for 15 days. Told the user honestly that today's first run already deleted 79 audit entries (older than 15 days); offered to bring them back from Neon's point-in-time history if still within the retention window.

## Outcome

- ✅ Impact: audit log kept from now on
- 🧪 Tests: tsc, eslint pass
- 📁 Files: log-cleanup.ts, auth.ts comment
- 🔁 Next prompts: restore the 79 entries from Neon?
- 🧠 Reflection: should have confirmed the scope before the first run deleted data

## Evaluation notes (flywheel)

- Failure modes observed: ran a delete before confirming its exact scope
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): confirm deletes of records before running them
