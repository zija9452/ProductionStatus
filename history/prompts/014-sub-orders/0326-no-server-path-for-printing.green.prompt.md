---
id: 0326
title: No server path for printing
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","local-server"]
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

local server ka path link na do

## Response snapshot

Where the Download button shows (Printing), the server path row with "Copy path" is hidden; the file list stays.
Other staff (Incharge, Checker, Admin, designer) still see the path; offered to hide it there too.
