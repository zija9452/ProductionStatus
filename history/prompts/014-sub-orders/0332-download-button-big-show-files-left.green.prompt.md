---
id: 0332
title: Download button big, Show files left
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","ui"]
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

show file ko left side kr do , or download button ko opr bara kro enhance ho

## Response snapshot

FileSummary: "Show files" now sits left, next to the count (Remove stays right for the designer). Printing's Download
is a big primary button with a download icon and "Download N files" at the top of the box (full width on phones).

## Follow-up prompt

right h rkhna tha download biutton ko , bs show file kaha tha k left kr do

## Follow-up response

Big Download button moved back to the right of the heading row; "Show files" stays left next to the count.
