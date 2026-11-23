---
id: 0275
title: Local server upload UI
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","office-share","designer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShareUpload.tsx
 - src/components/work/ActionBox.tsx
tests:
 - npx vitest run (326 passed), tsc, eslint
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , is ki ui thk kro professional and enhance kro

## Response snapshot

Upload & submit (order) redesigned, flat: header "Print files Rev 1.1" with a status on the right (green dot "Local server · \srv-1\F" · Change; red when the wrong folder); a dashed drop zone with folder icon, "Drop the order folder here or Choose folder / Add files", hint "CDR, AI, PDF… any size. Folders inside are kept."; drag and drop of folders (opened all the way down, paths kept); progress bar "45 of 142 files · 32%"; after saving a green summary "✓ 142 files · 3 folders · 1.2 GB · on the local server", the path in a row with Copy path, Show files grouped by folder with sizes, Remove. Not connected: a centred red panel "Connect your local server first" with the button. Test print approved as a green line; note label "Note for the Incharge"; Submit disabled until files are saved. Staff view (Incharge/Admin/production) uses the same summary.

## Outcome

- ✅ Impact: clearer, professional upload
- 🧪 Tests: 326 passed; tsc + eslint clean; not seen in a browser
- 📁 Files: 2
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
