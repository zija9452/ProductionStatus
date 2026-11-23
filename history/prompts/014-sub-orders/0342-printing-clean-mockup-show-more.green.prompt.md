---
id: 0342
title: Printing clean mockup, Show more band
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","mockup","band","picture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

mjhe lg rha he pic me likha hua mr or Or- nmb me ghlti na kr den prhen me , or 6 he jb k mr 3 to wo 3 ko 6 or 6 ko 3 na kr den ,
dikhe hi na nmb ? itna hide ho skta he ? show more krne pr visible ho ?
(mid-turn) ye patti hr dafa alg lgaty hen hm ? ya phr ek hi br pic pr lg jati he ?
(mid-turn) show more ka button left side ho

## Response snapshot

sourcePics now carry plainUrl (staff only, the unbanded URL). Printing's Approved mockup shows the clean picture;
"Show more" (left, under the picture) swaps to the banded one, "Show less" back. Explained the band: a Cloudinary URL
transformation added when shown, the stored file stays clean.

## Follow-up prompt

yr to double pics render na kro na , itni crop kr do pic niche se jitni patti hoti he hmari , or show more krne se puri pic dikha doi
(mid-turn) right side ho show more button

## Follow-up response

Dropped plainUrl: one banded picture. The band (7% of the width, at the bottom) is hidden with a -7% bottom margin
inside an overflow-hidden link; "Show more" shows the whole picture, "Show less" crops again. Button moved right.
