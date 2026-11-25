---
id: 0745
title: Consumed last 30 days, server paging
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "consumed", "paging", "search", "performance"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/fabric-use.ts
 - src/lib/domain/fabric-use.ts
 - src/app/(staff)/app/fabric-use-actions.ts (new)
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/FabricUse.tsx
 - tests/unit/fabric-use.test.ts
tests:
 - npx tsc --noEmit (clean)
 - npx vitest run tests/unit (698 passed)
 - estimateOrders / consumedPage run on real data (tsx)
---

## Prompt

ok , last 30 days ka data aye bs , or mention bhi ho k is date se is date tk data he ye bs, or server se 50 -50 kr k ayen , isse heavy nhi hoga , or date select ki ya filter me 30 k or peeche ka data filter kia to wo search k show kr dena , jese k fabric or customer ka last 30 day ka , or order nmb koi 3 month pehle ki search ki to wo show krwa dena , thk he or multiple order nmb bhi to de sken , dono me ,

ok , order date ko mjhe define kr dena dono chips ki , short me >

## Response snapshot

Estimate stays complete (server loads only parts not through Transfer or with a waiting shortfall). Consumed: new `consumedPage` on the server (action `loadConsumed`, Admin only, safe()) loads the parts whose fabric was used in the range (first Transfer/Cutting day, Pakistan time), default last 30 days; order numbers search all dates; customer/fabric filter within the range; returns 50 rows per call plus fabric totals and customers of the whole range; table loads more on scroll. Page says the range ("Used on 27/10/2026 – 25/11/2026 · last 30 days"). Order # takes several numbers ("1691, 1700"), in both views. Date column: Estimate "Order date", Consumed "Used on".

## Outcome

- ✅ Impact: Overview no longer loads every used order; Consumed is bounded and paged.
- 🧪 Tests: 698 pass; real data: Estimate OR-1690-1, Consumed (30 days) OR-1691-1 2.30 kg, search 1691 found at any date.
- 📁 Files: see list.
- 🔁 Next prompts: owner checks in the browser.
- 🧠 Reflection: totals must be worked out over the whole range on the server, not the loaded page.

## Evaluation notes (flywheel)

- Failure modes observed: shortfall code token ("1691-1-S1") missed the OR- prefix; caught by a test
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
