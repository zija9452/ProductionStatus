---
id: 0395
title: Artwork edit inline on sheet
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "job-sheet", "inline-edit", "ui"]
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

artwork edit ka form thk kro , k alg se from na aye , whi edit krne ko a ajaye na , jese wp pic lgi he to replace kr sken whi pr , uper name sk cosl editable hon , ? possible he ?

(mid-turn) general instruction left side ayen , or finishing ki right side pr

## Response snapshot

ArtworkEditor no longer shows a separate form: the ArtworkSheet preview takes an optional `edit` prop. Header values are typed in place (dashed underline), clicking a part picture replaces it (upload + saveArtworkPart), part names are editable under each picture, hover shows ← → ✕ to move/remove; "+ Add part" under the sheet; instruction picker stays below. Upload logic shared in `uploadPart`. Sheet footer: general instructions bottom-left, Finishing bottom-right (screen and print).

## Outcome

- ✅ Impact: inline WYSIWYG artwork editing; instruction placement changed
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: print path unchanged since `edit` is only passed by the editor

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
