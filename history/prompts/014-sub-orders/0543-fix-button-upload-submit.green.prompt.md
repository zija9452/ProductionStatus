---
id: 0543
title: Fix button Upload and submit
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","designer","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SfTop.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , file fixed upload photo ka aye text jee order me ata tha

## Response snapshot

Designer's shortfall button now reads "Upload & submit" with the upload icon (FiUpload), as on an order, instead of
"File fixed · send to Incharge"; it opens the same panel.
