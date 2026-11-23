---
id: 0197
title: Sub-orders with On hold plan
stage: plan
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: /sp.plan
labels: ["orders","sub-orders","on-hold","plan"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/014-sub-orders/plan.md
  - specs/014-sub-orders/research.md
  - specs/014-sub-orders/data-model.md
  - specs/014-sub-orders/contracts/server-actions.md
  - specs/014-sub-orders/quickstart.md
tests:
  - none
---

## Prompt

kro

(commit 013, then /sp.plan)

## Response snapshot

- Committed the 013 work (ba2252d) without the owner's reference files. Fast-forwarded 014 and committed the spec (1f35757).
- **Plan**:
  - Each part is its own request row (OR-n-k), tied by order_group and group_code.
  - New holder values `hold` (out of every list by construction) and `cancelled` (orders had no cancel).
  - releaseHeld runs in every approval path.
  - P2: packed_at for dispatching together.
  - Migration 0047 is additive.

## Outcome

- ✅ Impact: plan ready for /sp.tasks
- 🧪 Tests: planned: unit sub-orders.test.ts, e2e sub-orders.spec.ts
- 📁 Files: 5
- 🔁 Next prompts: /sp.tasks
- 🧠 Reflection: found that orders had no cancel state; added `cancelled`

## Evaluation notes (flywheel)

- Failure modes observed: an assumption about an existing order cancel, caught while checking the code
- Graders run and results (PASS/FAIL): constitution gate PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
