---
id: 0359
title: Test prints one card
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","staff","ui","flat-ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

mene pythin use nhi ki , tm pythin script us ekrrhe ho >??
jisse easy l;ge edit kr lo , bs fast and correct ho
designers k pas or ye incharge admin pas alg alg spce le rha he tp, ek card me nhi a skte kia ?? jese mockup kkia tha hm ne

## Response snapshot

Explained the temp Python edits (nothing in the repo); owner OK with any method (memory updated). Staff "Test prints"
section is now one card like a mockup article: the newest test print (photos + facts + pill) and "Earlier test prints
(n)" folded inside, each opening to its photos and facts.
