---
id: 0343
title: Transfer approved mockup only
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["transfer","production","mockup","component"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ApprovedMockup.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Test print file · Rev 1 · one size / 6 files · 616 KB / Show files / \srv-1\F\JNS Portal\Filing Incharge\Hira\ss sports\OR-1006-1 - rgrt\print-files / Copy path
transfer pr ye section hi na aye , bs pic a jaye mockup ki jese printing me thi wese hi, us ka bna lo component

## Response snapshot

Moved PrintGuide out of WorkList into its own component ApprovedMockup (band cropped, Show more on the right).
Transfer: no print files section; Printing and Transfer both show ApprovedMockup.

## Follow-up prompt

Test prints · 1 … Customer files · 0 / History · 7 steps · sent back 0× — ye transfer pr bhi show na ho

## Follow-up response

`lean = printing || transfer`: Test prints, Customer files and History are hidden for both.
