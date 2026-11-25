---
id: 0737
title: Artwork neck not wider than front
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["artwork", "ui", "layout", "neck"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx eslint src/components/work/Artwork.tsx (clean)
---

## Prompt

artwork me neck q itni bari a rhi he ?

ok

## Response snapshot

Cause: a part's width = its picture's ratio × its row's height; the neck row is ~1/3 of the Front row's height but a neck picture is ~8:1, so it came out ~4× wider than the Front and filled the page width. Fix: the hero row reports its first part's (Front's) width via ResizeObserver (offsetWidth, page pixels) and the neck row caps each part's maxWidth to it; pictures sit at the bottom of their box (object-bottom) so a capped neck stays on its name. The designer's resize handle still works.

## Outcome

- ✅ Impact: the neck is never wider than the Front on the artwork (screen, image export and print).
- 🧪 Tests: typecheck and lint clean; not tried in the browser.
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner checks an artwork with a neck.
- 🧠 Reflection: height-driven layouts need a width cap for very wide pictures.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
