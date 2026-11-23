---
id: 0366
title: Wipe test data reset numbers
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data","cleanup","sequences"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - PROGRESS.md
tests:
 - row counts after delete: request 0, request_file 0, shortfall 0
---

## Prompt

ok

## Response snapshot

Deleted 73 Cloudinary files (none shared with customer_doc), all requests (MR-1001..1003, OR-1001-1..4,
OR-1002-1..2, OR-1006-1) with cascades, reset mockup_code_seq and order_code_seq so the next codes are MR-1001 / OR-1001.
Office server folders not touched (server cannot reach \\srv-1).

## Outcome

- ✅ Impact: clean test DB, numbering restarted
- 🧪 Tests: counts verified 0
- 📁 Files: PROGRESS.md
- 🔁 Next prompts: browser check of 015 on fresh MR
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
