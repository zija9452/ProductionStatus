---
id: 0496
title: Explicit history kinds and e2e fixtures
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["architecture", "history", "e2e", "refactor"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/history-kind.ts
 - src/lib/domain/{mockup-flow,order-flow,production}.ts
 - src/lib/requests/{workflow,create-order,master-order,shipments,shortfalls}.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - tests/unit/move-kinds.test.ts
 - tests/unit/production.test.ts
 - tests/e2e/fixtures/users.ts
 - tests/e2e/article-approval.spec.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src tests (pass)
 - npx vitest run tests/unit (595 pass; new move-kinds test: every planner move's kind = its action's kind in every state)
 - source scan: 43 written kinds vs their action text, 0 real mismatches
 - e2e article-approval: stuck on button "→ Assign to Incharge", which no longer exists (spec last changed 2026-10-28)
---

## Prompt

ok kr do

(mid-turn) kitni der me hoga ye khatam ??

## Response snapshot

Every request_history writer now states its own kind (and data: rev, stage, deadline dates, qty, approve/approved/byAdmin, reopenFor); planners (planMove, planOrderMove, planComplete, testPrintReturn) return kind with the move; withKinds requires a kind and, outside production, throws if it does not match the action text. Found and fixed a gap: "Reassigned to …" mapped to "other" before. "Designing completed" (master order) maps to stage_completed/designing. E2E fixtures now create their own "e2e Jersey/Shorts/Trouser" products instead of relying on the dev catalog. The e2e specs themselves are three weeks behind the UI (buttons renamed), so they fail on old button names, not on this change; updating them is a separate job.

## Outcome

- ✅ Impact: history fully typed at write and read; e2e no longer depends on dev catalog
- 🧪 Tests: see above
- 📁 Files: see list
- 🔁 Next prompts: owner decides whether to update the outdated e2e specs
- 🧠 Reflection: the mismatch guard and the planner test catch wrong kinds before they are stored
