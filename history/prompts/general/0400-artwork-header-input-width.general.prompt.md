---
id: 0400
title: Artwork header input width
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "header", "ui"]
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

C:\Users\Administrator\Pictures\Capture.PNG , ye left side line logo k itne kareebq a rhi hen

## Response snapshot

The header's editable values filled the whole column, so their dashed line ran up to the logo. They are now only as wide as their text (field-sizing: content, min 3ch, max the column, justify-self-start); w-full moved off the shared INLINE class onto the part-name input only.

## Outcome

- ✅ Impact: dashed lines stop at the text, gap to the logo kept
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner check
- 🧠 Reflection: field-sizing needs Chrome 123+ (office uses Chrome)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
