---
id: 0383
title: No shortfall button Printing Transfer
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui","production"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/production.ts
 - src/components/work/StageTop.tsx
 - src/app/(staff)/app/shortfall-actions.ts
tests:
 - unit 451 passed; tsc + eslint clean
---

## Prompt

or shortfall printing se button remove kro , whn nhi bnaty hen shortfall isi trha transfer pr bhi nhi bnaty hen ,

(mid-turn) sirf filhal ui se button remove kr dety

## Response snapshot

UI only: the "⚠ Shortfall" button is hidden at Printing and Transfer (StageTop and the shortfall panel's canReport) via
reportsShortfalls(stage). A server-side block was added first and then removed on the owner's word ("sirf ui se").

## Outcome

- ✅ Impact: no shortfall button at Printing / Transfer
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
