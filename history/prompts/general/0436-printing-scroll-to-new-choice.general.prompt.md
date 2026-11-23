---
id: 0436
title: Printing form scroll to new choice
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing", "paper", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/PrintRunForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

printing pr brand select kia to size aya ye perfect he ,l lekin auto page neeche nhi jaye ga , k pta chle k ye bhi aya he new ?

## Response snapshot

In Printing's "Send to Transfer" form, choosing a paper brand smoothly scrolls the new Paper size choices into view, and choosing a size scrolls the Paper GSM into view (scrollIntoView, block "nearest", with a little bottom margin).

## Outcome

- ✅ Impact: the next choice is seen at once
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/PrintRunForm.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: "nearest" scrolls only when the choice is out of view

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
