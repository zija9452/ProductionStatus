---
id: 1586
title: Email remove outer padding
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","template","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/email/layout.ts
tests:
 - npx tsc --noEmit
 - npx vitest run tests/unit/email-layout.test.ts (4 passed)
---

## Prompt

Remove outside padding in gmail template

## Response snapshot

Outer cell padding (28px top/bottom, 12px sides) set to 0, so the card touches the top, bottom and sides on phones. The © line that sat below the card moved inside the footer, so no gray strip remains under it. Gray page colour still shows beside the 560px card on wide screens; offered to make it white.

## Outcome

- ✅ Impact: No gap around the email card.
- 🧪 Tests: tsc ok, 4 unit tests pass; not checked in Gmail
- 📁 Files: src/lib/email/layout.ts
- 🔁 Next prompts: maybe white page background
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
