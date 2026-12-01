---
id: 1203
title: Progress bar meaning
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1203-progress-bar-meaning.general.prompt.md
tests:
 - none
---

## Prompt

(pasted) Booked ✓ In transit ✓ Out for delivery 4 Delivered

 , kia mtlb /

## Response snapshot

Progress bar of the 4 delivery steps: ✓ = step done (Booked, In transit, Out for delivery), 4 = step 4 Delivered not reached yet; bold label = current step; red ! = problem. Offered to replace the number with an empty box.

## Outcome

- ✅ Impact: explained
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: maybe hide numbers
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
