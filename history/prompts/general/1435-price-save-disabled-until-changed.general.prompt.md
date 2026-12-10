---
id: 1435
title: Price Save disabled until changed
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["price-list","admin","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/PriceAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/admin/PriceAdmin.tsx (pass)
---

## Prompt

ye kese thk kia he , disable krna tha button , redirect nhi krna tha page pr , use best practices

## Response snapshot

Replaced the "unchanged form just closes" behaviour: on an existing price the Save button is now disabled until a field differs from the values the form opened with (Enter on an untouched form does nothing too). A real save still closes the panel. New-price form unchanged ("Add price" enabled; required fields validate).

## Outcome

- ✅ Impact: No accidental re-saves; no unexpected close on untouched form
- 🧪 Tests: tsc and eslint clean; no browser test (not asked)
- 📁 Files: src/components/admin/PriceAdmin.tsx
- 🔁 Next prompts: confirm whether a real save should close the panel
- 🧠 Reflection: Previous fix guessed "close" for no-change; user wanted a disabled button

## Evaluation notes (flywheel)

- Failure modes observed: misread intent on no-change behaviour
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
