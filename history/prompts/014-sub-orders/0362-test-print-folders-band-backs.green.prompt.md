---
id: 0362
title: Test print folders, band, sent-back count
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","share-folders","band","counts"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/storage/share-paths.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/components/work/ShareUpload.tsx
 - src/components/work/ActionBox.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx vitest run tests/unit (433 passed)
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

code ki need nhi he a , ye to wese bhi overwrite kr den e files , jo customer k pas gyi hi nhi he , or server me bhi bs wo rkhen ge jo customer k pas gyi hon jese rev 1,2,3, isi trha back jaye jese internally hm chnage krwa rhe hon to wo overwrite kr den ge hm local server me hi , qk physical ki pics to hmari bs customer k pas jayen gi camera se ? samjh aya ?? bs hmy back ka pta ho k kitni br revsion krwaya he , record nhi chahiye he files ka , just nmb chahiye hen
(mid-turn) pehle plan to btao k hua kia ?? kiya kia ??

## Response snapshot

Office server: a test print's files go to test-print-rev-n (n = customer's TP Rev), replaced on internal redos; full
order stays print-files (server check accepts both). Camera TP photos get band "J&S · OR-… · Test print Rev n" (no
code). Staff test print card shows "Sent back: k times" per Rev (Sent back rows between customer change requests).
Explained the plan and what was done after the owner asked.

## Follow-up prompt

3. hr rev me nhi blke usi order k test print me total kitni br back hua he , jese 1 rev me 2 , 2 rev me 4 back and 3 me rev me 6 back to total aye back me 12 back
(mid-turn) aesa hi hua he ??

## Follow-up response

Per-Rev "Sent back" row removed; one total under the test print title: "sent back N times in all" — every Sent back
row up to the customer's test print approval (full-order backs after approval not counted).
