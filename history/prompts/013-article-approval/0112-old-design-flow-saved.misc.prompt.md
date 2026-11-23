---
id: "0112"
title: "Old design flow saved for later"
stage: misc
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "old-design", "decision"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - PROGRESS.md
tests:
  - none
---

## Prompt

mtlb k wo jo old design he, wo mockup me add nhi hoga kia , add krte hi ? ya order den ge tb hoga add ?? kia flow he is ka ??
(then) thk he , foran mockup na bne , jb tk customer order na de , old mockup add kia , order dia us ka , req gyi ab order me to likha aye ga na k ye old design ka order he , to admin de de order designer ko , ab incharge ka kam he ye k wo actual pics lgaye us order ki , lgaye ya na lgaye , abhi is ko saved rkho , changes na krna kch

## Response snapshot

Explained today's flow (old design lives only on the order line; no mockup). Saved the owner's decision in
PROGRESS.md (pending 9) and memory without code changes: no mockup on add, only the order; order marked "Old design";
Admin forwards; Incharge may attach the real pictures. Open: whether those become a reusable mockup.

## Outcome

- Impact: decision recorded for a later session; no code changed.
