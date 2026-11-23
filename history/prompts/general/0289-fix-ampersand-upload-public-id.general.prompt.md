---
id: 0289
title: Fix ampersand upload public id error
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["upload","cloudinary","bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/storage/keys.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
tests:
 - npx tsc --noEmit
---

## Prompt

Upload & submit · MR-1003
basketball J&S SAmple-01.jpg: Upload failed (400): public_id (customers/ss-sports-832d/requests/b1a49cef-fc2e-44d0-91c4-203265bb9058/mockups/drafts/4edd87cd-456a-47a4-97a3-e7131bceba6b/1794287310945-basketball J&S SAmple-01) is invalid
Article 1 · Jersey · Crew Neck Jersey 2 · Crew Neck Jersey 2 → Rev 1.1 (new pictures)
↩ Incharge asked for changes: Admin: color ye nhi he ,

sdfsf
basketball J&S SAmple-01.jpg
Failed×
Main
basketball J&S SAmple-02.jpg
×
Make main
basketball J&S SAmple-03.jpg
×
Make main
+
Upload

ye q error he ?

## Response snapshot

Cause: designer upload and both chat reply uploads built the key with share-paths safeSegment (Windows-safe only), which keeps "&"; Cloudinary rejects & # % ? in public_id. Exported the cloud safeSegment from storage/keys.ts and used it in those 3 places.

## Outcome

- ✅ Impact: files named with & # % ? upload
- 🧪 Tests: tsc clean; owner retry pending
- 📁 Files: 3
- 🔁 Next prompts: none
- 🧠 Reflection: two same-named helpers caused it

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
