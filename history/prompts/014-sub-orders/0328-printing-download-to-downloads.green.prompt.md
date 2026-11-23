---
id: 0328
title: Printing download to Downloads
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
 - src/lib/storage/share-client.ts
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit (passed before zip removal; zip test removed with zip.ts)
---

## Prompt

⬇ Download 6 files
Saved as folder “OR-1004-1 - ss sports”. khud hi download ho jaye na download folder me in anm k sath , dynamically

(mid-turn) zip na ajye , phr zip ko exract krna pry ga pehle , ek kam kro is nam ka copy de do , k ckick kro to co[y hojaye

## Response snapshot

Browsers can't create a folder in Downloads. Tried a zip (built and verified with Expand-Archive) but the owner said no
zip; removed it. Now Download reads the files from the connected office server and downloads each one to Downloads
(a file in a sub-folder gets "Front - name"); the folder name "<order> - <customer>" is shown with a Copy button.
No save-folder picker any more (readShareFiles replaces copyShareFiles/downloadFolder).
