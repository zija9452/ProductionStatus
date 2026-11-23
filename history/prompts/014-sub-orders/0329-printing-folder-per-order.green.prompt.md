---
id: 0329
title: Printing folder per order
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","folder"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShareUpload.tsx
 - src/lib/storage/share-client.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

single file download ho rhi hen , folder crreate krna ka a hi nhi a rh ahe q ?
mtlb koi or order bhi use me hi saved ho jata?
ok

## Response snapshot

Browsers can't make folders with plain downloads. Restored the one-time pick: the first Download asks for a folder
(Downloads), kept in IndexedDB; every order then gets its own "<order> - <customer>" folder inside it, sub-folders
kept, re-download overwrites. Picker asked before reading files (needs the click). Copy-name row replaced by a note.
