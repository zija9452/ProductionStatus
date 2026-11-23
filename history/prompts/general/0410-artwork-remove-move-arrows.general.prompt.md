---
id: 0410
title: Artwork remove move arrows
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/work/Artwork.tsx (pass)
---

## Prompt

<> ye icons remove kr do pics se , qk ab to  drag kr lete hen na hm

## Response snapshot

Removed the ← → (move earlier/later) buttons from the parts' hover bar, with the now unused `move` handler and Row's `count` prop. The hover bar keeps ↺ (put back, when moved) and ✕ (take out).

## Outcome

- ✅ Impact: simpler hover bar; parts placed by dragging
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: which two parts print big now follows the list order only (Front/Back first on a new artwork)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
