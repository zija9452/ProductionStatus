---
id: 0404
title: Artwork pictures kept only on Save
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "upload", "save", "cancel"]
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

pics bh saved pr rhen , cancel pr purani hi rhen

## Response snapshot

In the artwork editor a picked picture is uploaded to storage but only kept as the part's picture on "Save artwork" (shown meanwhile from a local object URL). saveArtwork now takes parts[].upload, in one transaction inserts its request_file row (old rows of that part deleted, their files removed after), and saves the artwork with the new fileIds. Cancel / close (and uploads replaced again or of removed parts) call the new discardArtworkUploads, which deletes those storage keys if no request_file uses them. The test-print part pictures (ArtworkParts) still save at once.

## Outcome

- ✅ Impact: Cancel keeps the old pictures; nothing changes until Save
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: Artwork.tsx, artwork-actions.ts
- 🔁 Next prompts: owner check
- 🧠 Reflection: closing the browser tab mid-edit leaves the uploaded file in storage (not used anywhere)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
