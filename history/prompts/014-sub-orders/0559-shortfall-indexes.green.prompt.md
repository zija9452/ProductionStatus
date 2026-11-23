---
id: 0559
title: Shortfall table indexes
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["db","schema","index","shortfall"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/shortfall.ts
 - drizzle/0093_shortfall_indexes.sql
 - drizzle/meta/_journal.json
 - drizzle/meta/0093_snapshot.json
tests:
 - npx tsc --noEmit (pass)
 - npm run db:migrate (applied on dev)
 - pg_indexes check (6 indexes present)
---

## Prompt

sb okay ja rha he , sb best pracice pr he ?? schema db cols and tabs bhi ?

ok 1 ok

## Response snapshot

Honest review: (1) shortfall tables had no indexes besides the code; (2) part split matches pieces by label text instead of row_no/part; (3) much work and migrations not committed. On "1 ok": added drizzle indexes (shortfall status+at, created_at, request_id, parent_id; shortfall_piece shortfall_id; shortfall_history shortfall_id+kind), generated migration 0093 (only CREATE INDEX), renamed to 0093_shortfall_indexes, applied to dev, confirmed in pg_indexes.

## Outcome

- Impact: shortfall lists and lookups use indexes as data grows.
- Tests: tsc clean; migration applied; indexes verified.
- Files: listed above
- Next prompts: point 2 (match pieces by row/part) later; commit the work.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
