---
id: 0361
title: TP band/folders advice, OR-1006-1 to customer
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","band","share-folders","data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (database only)
tests:
 - none
---

## Prompt

ok , or test print me bhi agr me whi patti dun to ?? ye thk rhe ga na? lekin is me sirf file ki pics nhi blke physical ki bhi pics hon gi ., me samjhun gi kese ise
or us pr jo file ki hen un pr bhi aye gi patti ? same code k sath na ?
lekin code q jaye ga ? hm is case me save nhi krte designing file ki pics db me or cloud pr ?? mjhe samjh nhia  rha he short me samjhao
or customer de k rev 2 ka ye code kito hm files me jahn dhunden ge ?? us me last rev hi hoga na ,qk overwrite ho jata he i guess ? test print to nhi hone chahiye hen shayadoverwrite ya kr dun ??
again use approval pr do customer ko , mtlb us ne approved nhi kia he

## Response snapshot

Advised: band on Camera's TP photos "J&S · OR-… · Test print Rev n · #ref" (one code per round); print files live
only on \srv-1 (path in DB), so no band there; today print-files is overwritten, so suggested a folder per test print
round (test-print-rev-n) and full-order files overwritten as now — not built, awaiting yes. OR-1006-1: Rev 3 had been
approved and then a change asked on Rev 2; set back to client / test print customer, removed those 2 history rows and
2 chat messages by id.
