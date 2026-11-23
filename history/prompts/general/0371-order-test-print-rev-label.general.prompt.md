---
id: 0371
title: Order test print Rev label
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","test-print","panel","list"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc + eslint clean; unit suite
---

## Prompt

order me revision nhi hoty hen na , test print revision hoty hen , to test print rev kr do

(follow-up after proposal: ok)

## Response snapshot

Order panels (main + Transfer/Cutting): label "Test print Rev", value "2 · ✓ approved"; line hidden on orders without a
test print. Order lists (Printing, Transfer, Cutting, any orders-only list): column "Test print Rev" ("–" without one).
Mockup lists keep "Rev".

## Outcome

- ✅ Impact: orders show only test print Revs
- 🧪 Tests: tsc + eslint clean
- 📁 Files: WorkList.tsx
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
