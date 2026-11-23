---
id: 0082
title: Customer order steps simplified
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["customer","order","status"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/request.ts
 - tests/unit/request.test.ts
 - src/components/requests/CustomerRequests.tsx
tests:
 - vitest 240 passed; tsc clean
---

## Prompt

(pasted customer progress: Received, Filing, Printing, Transfer, Cutting, Stitching, Finishing, Packing, Dispatched)
ye status hm customer ko dikhayen ge nh , qk ye to local server pr hoga na , to ?

## Response snapshot

Agreed: the customer no longer sees production stages. Customer order steps are Received → Preparing print files → In production → Dispatched (Printing … Packing collapse into "In production"); staff keep the detailed stages. Tests updated.

## Outcome

- Impact: customer status matches what the cloud knows
- Tests: unit pass
- Files: listed above
- Next prompts: dispatch sync from the office server (010)
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
