---
id: 0401
title: Artwork header logo bigger
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "header", "logo"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
tests:
 - none (class change only)
---

## Prompt

is me heading me jns ka logo bara kro size

## Response snapshot

Header J&S logo h-14 (56px) → h-20 (80px), screen and print; the header line gets a little taller, the parts area a little shorter.

## Outcome

- ✅ Impact: bigger logo on the artwork header
- 🧪 Tests: none needed
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner may want it bigger/smaller
- 🧠 Reflection: header height drives the parts area height

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
