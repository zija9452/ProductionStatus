---
id: 0324
title: Incharge sees print files path
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","print-files","local-server","incharge"]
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

thk he designer k pas se checker k pas checker k ps se incharge k pas , agr ab incharge dekhna chahe to us k pas to link bhi show nhi ho rhi he , k wo dekh ske, q ?

## Response snapshot

FrontFiles (print files with the office folder path + list) showed only for viewers without chats (production); the
Incharge/Checker/Admin chat says only "N print files on the local server". Now orders show FrontFiles (quiet: nothing
when no files) for staff with chats too; rev falls back to the order's latest print rev.
