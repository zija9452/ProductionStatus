---
id: 0950
title: Implement lock order sizes
stage: green
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: 018-lock-order-sizes
branch: main
user: Zija Yaseen
command: /sp.plan + /sp.tasks + /sp.implement (inline)
labels: ["fabric-use", "printing-paper", "data-snapshot", "migration"]
links:
  spec: specs/018-lock-order-sizes/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/018-lock-order-sizes/plan.md
 - specs/018-lock-order-sizes/tasks.md
 - specs/018-lock-order-sizes/spec.md
 - src/lib/domain/material-lock.ts
 - src/lib/domain/fabric-use.ts
 - src/lib/domain/history-kind.ts
 - src/lib/db/schema/request.ts
 - drizzle/0110_order_material.sql
 - src/lib/requests/fabric-use.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/master-order.ts
 - src/app/(staff)/app/fabric-use-actions.ts
 - src/components/work/FabricUse.tsx
 - scripts/lock-order-material.mts
 - tests/unit/material-lock.test.ts
 - tests/unit/fabric-use.test.ts
tests:
 - tests/unit (50 files, 725 tests)
 - one-time fill run twice on the real DB (totals unchanged, idempotent)
 - next build
---

## Prompt

ok , complete kro , or short me flow btao

(mid-turn) acha jo empty hon un pr auto na lge . blke us ki row me se ja kr fetch ka button ho or admin chahe to kre , chahe to na kre , bs consumed me likha ajye k itne order me abhi apne width height hi nhi di he ,

## Response snapshot

Wrote plan.md and tasks.md, then implemented: pure settleMaterial (lock at first Printing/Transfer/Cutting, save paper/fabric for order and each redo, no auto-fill; Admin fetch "missing" or "all"); order_material table (migration 0110, applied); loadOrders settles and upserts, uses locked sizes and saved figures; lock hooks after completeStage, shortfall next and made-before orders; fetchSizes Admin action with history kind sizes_fetched and old → new note; side panel Sizes line + buttons; Consumed shows count of orders with unmeasured sizes. One-time fill: 30 parts locked (30 paper, 24 fabric), totals unchanged, second run wrote nothing. 725 unit tests pass, tsc clean, build OK. Spec/plan updated for the no-auto-fill decision.

## Outcome

- ✅ Impact: Old orders' paper/fabric no longer move with style, margin or formula changes
- 🧪 Tests: 725 passed; build OK; fill idempotent
- 📁 Files: 17
- 🔁 Next prompts: owner checks Fabric use in the browser; optional ADR
- 🧠 Reflection: settling in the read path means no stage writer is missed

## Evaluation notes (flywheel)

- Failure modes observed: a stray `cat >` without stdin hung one command (stopped)
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
