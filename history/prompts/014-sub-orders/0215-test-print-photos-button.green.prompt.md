---
id: 0215
title: Test print photos button
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","uploads","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

jb designing k pas aye to physical pics attached krne ka option bhi aye us k pas

## Response snapshot

- New "📷 Send photos to Admin" button at the top of the panel. It appears for the Filing Incharge when the test print sample is back from Cutting (`tp_photos`).
- The pop-up takes up to 10 photos (images only) and an optional note.
- On send, the photos upload and go as one message in the Admin chat. That message hands the test print to Admin (the existing `testPrintHandOff`).

## Outcome

- ✅ Impact: the Incharge attaches the real sample photos from one clear button.
- 🧪 Tests: typecheck and lint clean.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check of the full test print loop.
- 🧠 Reflection: this reuses the chat hand-off, so Admin's bell and the chat stay the same.
