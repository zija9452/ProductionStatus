---
id: 0409
title: Artwork resize for server pictures
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "bugfix", "resize"]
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

resize hi nhi ho rhi hen pics artwork me , q?

## Response snapshot

Bug from the move to office-server pictures: the resize handle showed only when `p.url` (a cloud link) was set, and the picture's shape was looked up by `p.url`, so server pictures (url null, shareKey set) had no handle and were laid out square. Now the handle shows for any picture shown, and the shape is keyed by the picture (url or shareKey).

## Outcome

- ✅ Impact: server pictures resize and keep their own shape
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner check
- 🧠 Reflection: should have checked url-only conditions when switching to shareKey

## Evaluation notes (flywheel)

- Failure modes observed: regression from the previous change
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
