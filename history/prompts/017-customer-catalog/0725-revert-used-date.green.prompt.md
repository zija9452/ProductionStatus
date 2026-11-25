---
id: 0725
title: Revert used date
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "revert"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/fabric-use.ts, src/lib/domain/fabric-use.ts (usedAt removed; back to before)
tests:
 - vitest 688 passed; tsc clean; no usedAt left
---

## Prompt

revert kr do ye bahi wali change ye thk he

## Response snapshot

Reverted the unused "used on" date (usedAt) from the loader and the domain types; the code is exactly as before that change. The Fabric use screen stays as it was (Estimate/Consumed switch on the heading, All filters, fabric tiles, table). No date range for consumption was added, and no customer-wise table.

## Outcome

- ✅ Impact: back to the approved state
- 🧪 Tests: pass
- 📁 Files: 2
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
