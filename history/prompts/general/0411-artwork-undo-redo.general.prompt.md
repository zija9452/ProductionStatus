---
id: 0411
title: Artwork editor undo redo
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "undo", "redo", "ui"]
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

top pr ho undo redo k ye <>

## Response snapshot

Artwork editor state moved to a reducer with past/future stacks (pure, safe under StrictMode). Changes within 600 ms of each other are one step (a drag, a word typed); up to 100 steps; a new change clears Redo. "↶ Undo" / "↷ Redo" buttons top right next to the Artwork heading, disabled when nothing to undo/redo; Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z inside the editor.

## Outcome

- ✅ Impact: designer can step back/forward through artwork edits before Save
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner check
- 🧠 Reflection: undo covers unsaved edits only; Save is the commit

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
