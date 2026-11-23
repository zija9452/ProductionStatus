---
id: 0405
title: Artwork upload only on Save
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "upload", "cloud", "test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
 - src/app/(staff)/app/artwork-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

cloud pr hi tb hi jaye replace ya edit ki hui pic jb saved artwork kren

(mid-turn) or test print ki to nhi jati na cloud pr ?? wo kahn se ati hen ??

## Response snapshot

Editor: picking a picture keeps the File on this computer (ArtworkPart.pending, preview via object URL, type/size checked); nothing goes to the cloud. "Save artwork" uploads each pending picture (overlay "Uploading picture n of m…"), then saveArtwork commits them in one transaction; if anything fails the uploaded files are removed (discardArtworkUploads). Cancel: nothing to clean. Explained test print: the print files go to the office server folder (\\srv-1\F), not the cloud; only the JPEG chosen as a part's picture is copied to the cloud at once (copyPartFromShare → saveArtworkPart) so the job sheet can show it.

## Outcome

- ✅ Impact: no cloud upload until Save
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: Artwork.tsx, artwork-actions.ts
- 🔁 Next prompts: owner may want test-print part pictures to wait too
- 🧠 Reflection: ArtworkParts component appears unused now

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
