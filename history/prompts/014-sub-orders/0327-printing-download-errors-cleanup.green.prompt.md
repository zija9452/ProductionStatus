---
id: 0327
title: Printing download errors cleanup
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","local-server","errors"]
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

A file is not on the local server any more. Ask the designer to upload the print files again. , ye error ghlt he , mera local server nhi tha connect to error ye ho k connect your srever first

(mid-turn) local server button nhi do

(mid-turn) Save in another folder ye  butto li nk remove

## Response snapshot

Download now checks the server first (saved folder, permission, "JNS Portal" folder present); if not, "Connect your
local server first." Only a NotFound while copying from a reachable server says "upload again". Reading no longer
creates folders on the server (read-only walk). No picker for the server, no Connect button, no "Save in another
folder" link (the save folder is asked once and remembered).
