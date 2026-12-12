---
id: 1551
title: Proxy checks every staff page
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security","proxy","access"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/proxy.ts
  - src/lib/domain/access.ts
  - tests/unit/proxy-staff-pages.test.ts
tests:
  - tests/unit/proxy-staff-pages.test.ts (21)
  - vitest 928 pass; tsc; eslint
---

## Prompt

mene admin ka ye copy kia app/administration/users or shipment mtlb pd acc me ja kr past kia site url k bd to users heading likhi hui ayi , mtln k ye proxy me nhi he ?

## Response snapshot

Explained: the page's own guard (canAccess) already blocked Shipment before any data; the "Users" heading was only the page shell shown before the guard's redirect. The proxy only handled customers and plain Admin. Added staffPageRedirect (pure, in access.ts: same canAccess rule, active role as getActiveRole, redirect to the role's first page, no loops, disabled/customers left to existing checks) and call it from the proxy for every /app page visit (one small DB read). Tried a live check with forged test sessions; that was blocked by the permission system, so verified with 21 unit tests covering every role × every page (and no redirect loops). 928 tests, tsc, eslint pass. Not browser-tested.

## Outcome

- Impact: wrong staff pages stopped before they start
- Tests: 928 pass
- Files: 3
- Next prompts: browser check by user
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: forged-session live test denied by permission system
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
