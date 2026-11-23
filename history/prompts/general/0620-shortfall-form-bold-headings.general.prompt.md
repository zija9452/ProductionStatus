---
id: 0620
title: Shortfall form bold headings
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shortfalls", "ui", "headings"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallForm.tsx
tests:
 - npx tsc --noEmit
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG is me uper ki do order id ki heading or niche ki alg q hen niche ki bold hen aese hi uper ki bhi kr do , shortfall me

## Response snapshot

In the Report shortfall form, the "Order" and "New shortfall" labels (small grey Field labels) now use the same
bold `text-sm` heading as "1 · Mistake department" (`CodeBoxes` in ShortfallForm.tsx).

## Outcome

- ✅ Impact: the two top headings match the section headings below
- 🧪 Tests: tsc pass
- 📁 Files: src/components/work/ShortfallForm.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
