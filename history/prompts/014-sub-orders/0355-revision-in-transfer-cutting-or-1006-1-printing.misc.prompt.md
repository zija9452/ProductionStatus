---
id: 0355
title: Revision in Transfer/Cutting; OR-1006-1 to Printing
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["revision","transfer","cutting","data","test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/components/work/TestPrintPhotos.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

admin pas dropdown aye , ek sath teeno nazar na ayen , or default pr inchage ka ho
These photos are removed; new ones come with the next send. ye na aye likha hua
revision sirf printig me likhi ati he , transfer or cutting me nhi ati kia ? likhi  ajaye wrna wo ye na samjhe k duplicate a gyi he
(mid-turn) or order dubara se porinting me kr do ye wala

## Response snapshot

Admin back: dropdown, Filing Incharge default; note line removed. Transfer/Cutting: "Revision" row in the panel
(TP Rev n / Rev n) and a "Rev" column in their lists. OR-1006-1 moved to Printing (test print printing). Mistake: the
cleanup compared times at ms precision and also removed round 2's "Test print sent to Printing" (restored, 16:12:30,
rev 2), and it deleted the 5 TP Rev 1 photo records the customer had seen (files stay in Cloudinary; rows not
restorable from the DB).
