---
id: 0539
title: Fix files on office server
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","designer","office-server","print-files"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShareUpload.tsx
 - src/components/work/SfTop.tsx
 - src/components/work/ShortfallList.tsx
 - src/app/(staff)/app/shortfall-actions.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/db/schema/shortfall.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - npx vitest run (600 passed)
---

## Prompt

mene kaah tha k koi shortfall incharge se designer k pas aye gi to pics upload krne ka option hoga jese server me hm folder or files rkhty hen printing ki , us trha ka , then wo isi trha printing me jaye ga , k wo log install kr sken ye , or saved whi hoga na order me local server me , to phr ?

(mid-turn) or designer k pas fix ka button he , images upload ka whi button q nhi he jo order me hota he , same flow chle ga na phr

## Response snapshot

Replaced the cloud image upload with the order's office-server flow: "File fixed" opens a side panel with the same
ShareUpload box (folder or files), saving to JNS Portal\Filing Incharge\<designer>\<customer>\<order> - <title>\
shortfalls\<code>; new upload replaces the folder. Server checks every file is a share file under that folder
(sfShare). Shortfall panel shows "Fixed files" via ShareFiles: Printing/Admin get the Download button (into
Downloads\<code> - <customer>), others see the path. Cloud upload action removed.
