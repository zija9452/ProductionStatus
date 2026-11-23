---
id: 0325
title: Printing downloads print files
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","local-server","file-system-access"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/storage/share-client.ts
 - src/components/work/ShareUpload.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

printing me download kaa button ho , or download ho jaye , order id k sath folder , or customer name bhi , link na do download ho jayen us k pas , possible he ?

## Response snapshot

Yes, browser-side (server can't read \srv-1). Printing's order panel: "⬇ Download N files" reads the print files from
the connected office server (File System Access API) and copies them into a folder on the PC (picked once, kept in
IndexedDB; "Save in another folder" to change) as "<order code> - <customer>", sub-folders kept, with progress.
Chrome/Edge on an office PC only; clear errors when the server is unreachable or a file is gone.
