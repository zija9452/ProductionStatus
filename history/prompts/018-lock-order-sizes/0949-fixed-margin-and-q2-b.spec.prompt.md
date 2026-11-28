---
id: 0949
title: Fixed margin and Q2 B
stage: spec
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: 018-lock-order-sizes
branch: main
user: Zija Yaseen
command: /sp.specify (clarification)
labels: ["fabric-use", "cutting-margin", "data-snapshot"]
links:
  spec: specs/018-lock-order-sizes/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/fabric-use.ts
 - src/lib/requests/fabric-use.ts
 - src/app/(staff)/app/fabric-use-actions.ts
 - src/components/work/FabricUse.tsx
 - specs/018-lock-order-sizes/spec.md
 - specs/018-lock-order-sizes/checklists/requirements.md
 - specs/017-customer-catalog/fabric-paper-calculation.md
tests:
 - tests/unit (49 files, 717 tests)
---

## Prompt

estimate se bhi remove kr do frontend se , or us me bhi fix rkho code se

(mid-turn) 2. ok recommended ,

## Response snapshot

Removed the cutting-margin picker (filter step, localStorage, chip) from Fabric use; added FABRIC_MARGIN = 0.5 × 0.5 in src/lib/domain/fabric-use.ts, used by the page (Estimate) and the server (Consumed); dropped margin from the loadConsumed input. Spec: FR-007 fixed margin everywhere, FR-010 estimate uses fixed margin, FR-013 option B ("Take sizes from the style again", Admin only, history logged), SC-006 added; checklist all pass. Doc 017 updated. tsc clean, lint no new issues, 717 unit tests pass.

## Outcome

- ✅ Impact: Margin fixed in code; spec 018 ready for /sp.plan
- 🧪 Tests: 717 passed
- 📁 Files: 4 code, 3 docs
- 🔁 Next prompts: /sp.plan
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): unit tests PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
