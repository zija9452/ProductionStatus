---
id: 0330
title: Printing download one box
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","flat-ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShareUpload.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG in dono section ko ek h section bna do

## Response snapshot

Download button and the files box were two blocks. FileSummary got `action` (right of the heading, next to Show files)
and `children` (lines inside the box); Printing's ShareDownload now renders one FileSummary with a small
"⬇ Download" button, the folder note and any error inside it.
