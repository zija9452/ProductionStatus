---
id: 0406
title: Artwork pictures from office server
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "office-server", "share", "test-print", "no-cloud"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
 - src/components/work/ShareUpload.tsx
 - src/app/(staff)/app/artwork-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (457 passed)
---

## Prompt

test print ki ye files cloud pr na jayen na , ye q jayen gi ? in ka koi kam nhi hen , ye to server se ayen gi local , qk designer whi rkhta he na ?

(answer to question) Sab server par (Recommended)

(mid-turn) pehle plan , short me

aesa ho k jb designer local folder or server connect krta he to url deta he k yhn ap ka data saved hoga , then folder or files whn saved ho jati hen , to jb job sheet bne to whi url dhoonde na mile to bta de k connect your local server first , or agr connect ho wo path mil jaye to pics show krwa de]

## Response snapshot

No cloud for artwork pictures. Test print: choosing a part JPEG no longer copies it to the cloud; the print_rev share file (with `part`) is the artwork picture. buildArtwork reads artwork_part + print_rev files with a part; share files return shareKey + shareRoot (cloud ones from older artworks still return a url); a newer file for the part wins over the saved one. Browser (PartSrc/useShareSrc) reads share pictures from this PC's connected folder: not connected → "Connect your local server first" (CONNECT_FIRST); permission needed → "Show the pictures" button; not found → full path via shareUnc(key, shareRoot). Editor: new pictures are written on Save to "<order folder>/artwork/" on the office folder (with this PC's folderRoot as shareRoot), then saveArtwork records them (provider share, key validated under that folder). Removed the cloud upload code (artworkUpload, saveArtworkPart, discardArtworkUploads, copyPartFromShare, ArtworkParts/PartPic).

## Outcome

- ✅ Impact: artwork pictures only on the office server; job sheet shows them on connected PCs
- 🧪 Tests: tsc, eslint, vitest 457 pass; browser check pending
- 📁 Files: Artwork.tsx, ShareUpload.tsx, artwork-actions.ts
- 🔁 Next prompts: owner browser test (connected / not connected / USB)
- 🧠 Reflection: job sheet pictures no longer show off the office network; old artwork pictures on the server are not deleted

## Evaluation notes (flywheel)

- Failure modes observed: owner asked for the plan first after code was already changed
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
