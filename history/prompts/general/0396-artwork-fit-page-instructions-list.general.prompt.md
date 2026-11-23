---
id: 0396
title: Artwork fit page and instructions list
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "job-sheet", "print", "layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
 - src/components/work/JobSheet.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint Artwork.tsx JobSheet.tsx (pass)
---

## Prompt

instructon ka font increse kro , or finishing : then niche se points out bn kr show hon wo text , or image jitni he utni hi aye , then dusra part , or print k wakt usi trha adjust ho jaye page , images nhi , mtlb k page hi wo resize ho jaye , kia hua he ?

## Response snapshot

Instructions font 11px → 13.5px; Finishing heading with bullet list under it (right side). Each part is now only as wide as its picture at the row height (aspect from naturalWidth/Height, container query units), next part right after, centred. New ArtworkPage: the artwork is always laid out at its printed size 194×136 mm and the whole page is scaled with CSS transform on screen (job sheet and editor); print uses no scale, so it matches the screen.

## Outcome

- ✅ Impact: screen and print artwork identical; tighter part layout
- 🧪 Tests: tsc + eslint clean; browser/print check pending
- 📁 Files: Artwork.tsx, JobSheet.tsx
- 🔁 Next prompts: owner print check
- 🧠 Reflection: earlier the box was width-driven on screen and height-driven on print, so cells (and pictures) changed shape

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
