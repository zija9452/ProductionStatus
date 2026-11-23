---
id: 0363
title: Mockup revision cleanup plan
stage: plan
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup","revisions","band","cloud-storage","plan"]
links:
  spec: specs/015-revision-cleanup/plan.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/015-revision-cleanup/plan.md
tests:
 - none
---

## Prompt

order me back nhi hoa us me shortfall hoti he to mtlb ye blkl alg he
ok ise saved kro history me , isi trha mjhe mockup me bhi code remove krna he or back ko overwrite krne hen , or just back ka count chahiye he cloud pr bhi back overwrite hon , whn bhi unnecessary storage na jaye , lekin sirf abhi ye plan bnao , kl dekhen ge ise.

## Response snapshot

Confirmed order backs vs shortfalls are separate. Saved the test print work (PHR 0362) and wrote
specs/015-revision-cleanup/plan.md: mockup band without code, internal backs replace unsent pictures (cloud delete),
only customer rounds kept as Rev 1/2/3, a "sent back N times" count; risks (irreversible deletes, chat pictures,
existing data). Nothing built.
