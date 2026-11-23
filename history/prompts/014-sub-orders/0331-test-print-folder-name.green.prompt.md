---
id: 0331
title: Test print folder name
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","download","test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShareUpload.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

note na aye , need nhi he , order id enough he na , bs test print me likha jaye folder me k ye test he , wrna is ka order aye ga same name se to overwrite hojaye ga

## Response snapshot

Removed the folder note (only the Chrome/Edge line stays for unsupported browsers). Printing's folder is
"<order> - <customer> - Test print" while the order is in its test print, so the full order's files later go to
"<order> - <customer>" and don't overwrite the sample's.
