---
id: 1406
title: Shipment code five digits from 1
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["numbering", "shipments", "migration", "production-db"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/shipment.ts
 - src/lib/requests/shipments.ts
 - src/lib/reports/shipment-report.ts
 - src/components/reports/ReportGenerator.tsx
 - drizzle/0116_shipment_code_from_1.sql
 - drizzle/meta/0116_snapshot.json
 - drizzle/meta/_journal.json
tests:
 - tests/unit (62 files, 828 passed); tsc --noEmit clean
---

## Prompt

shipment me bhi same hi kro
(mid-turn) or shortfall , confirmation to handle ho jayen gi khud hi ?

## Response snapshot

shipment_code_seq now starts at 1 (migration 0116 with RESTART WITH 1; 0 shipments existed; applied to production Neon, verified start 1). Shipment codes use padCodeNumber: SH-00001 … SH-99999, then SH-100000; the form's "next ID" too. Shortfall and confirmation codes are built from the order part code (sfCodeFor / cfCodeFor: OR-00001-1-S1, OR-00001-1-C1), so they follow automatically with no change.

## Outcome

- ✅ Impact: SH codes match MR/OR 5-digit style
- 🧪 Tests: unit 828 passed, typecheck clean
- 📁 Files: shipment schema, shipments.ts, two comments, migration 0116
- 🔁 Next prompts: deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
