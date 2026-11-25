---
id: 0739
title: Fix redone shortfall check
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "shortfall", "bug", "sql"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/fabric-use.ts
tests:
 - fabricUseOrders() run for OR-1691-1 (tsx)
 - npx vitest run tests/unit (695 passed)
---

## Prompt

Order # OR-1691-1 · fabric testing · ss sports · Round Neck Jersey · Light Mesh 200 GSM · Status Cutting · Fabric: Order (used) 1.67 kg · 6 pcs · Used so far 1.67 kg · By size M 6 2152.9 in² 1.67 kg

consume me ye details ghlt ayi he na ?? 1.67 to order ka tha , or shortfal ka 0.63 tha ? nhi ?? ye aesa ana chahiye tha ?

mene agy brha di he na shortfall

## Response snapshot

Yes, it was wrong. The "redone" check sat in a select, where Drizzle printed a bare "id"; inside the subquery that meant shortfall_history.id, so it was always false. OR-1691-1-S1 had been moved on (status merged), so it was neither waiting (not open) nor redone, and was dropped. Wrote "shortfall"."id" explicitly. Now OR-1691-1 in Consumed: order 1.67 + shortfall redone 0.63 = 2.30 kg used; nothing in Estimate.

## Outcome

- ✅ Impact: redone shortfalls add to the order's used fabric.
- 🧪 Tests: server function checked on the real order; 695 unit tests pass.
- 📁 Files: src/lib/requests/fabric-use.ts
- 🔁 Next prompts: owner refreshes Fabric use.
- 🧠 Reflection: check correlated subqueries with toSQL(); Drizzle drops the table name in select fields.

## Evaluation notes (flywheel)

- Failure modes observed: unqualified column in a correlated subquery
- Graders run and results (PASS/FAIL): manual run PASS, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
