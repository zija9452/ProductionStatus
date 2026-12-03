---
id: 1333
title: Remove Packed Completed tab
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["nav", "packing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/nav.ts
  - tests/unit/nav.test.ts
tests:
  - unit 820/820 (1 new)
  - tsc, eslint
---

## Prompt

packed me completed me kch nhi jata he to remove kr do completed ka tab ?

## Response snapshot

Checked the DB: no stage_completed history for packing, either for orders or for shortfalls. Packing sends nothing on (Shipment takes packed orders). Removed "Completed" from the packing sidebar in navFor.

Consequences:
- /app/completed is no longer allowed for packing (redirects to the queue);
- it is no longer saved for offline use.
Other stages are unchanged. Added a unit test.

## Outcome

- ✅ Impact: Packed sidebar shows only "Packed queue".
- 🧪 Tests: unit 820/820
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
