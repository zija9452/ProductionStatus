---
id: 1497
title: Paid percent rounding fix
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","invoice","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/PaidWhen.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

100% paid · $770.00 of $772.00
Still due $2.00 , why 1000% paid show?

## Response snapshot

770/772 = 99.74% was rounded with Math.round to 100%. Changed to round down and cap at 99% while a balance remains; 100% only when balance is 0.

## Outcome

- ✅ Impact: Paid % no longer shows 100% while money is still due.
- 🧪 Tests: tsc passes.
- 📁 Files: PaidWhen.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: Progress percentages for money should round down.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
