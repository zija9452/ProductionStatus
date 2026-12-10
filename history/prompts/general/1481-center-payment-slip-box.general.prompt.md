---
id: 1481
title: Center payment slip box
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","payments","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/FilePicker.tsx
 - src/components/portal/PayProof.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

add photo pdf , ye box k side se lg rha he center kro

## Response snapshot

Added a `center` option to FilePicker: the tiles sit in the middle of a full-width dashed box (light grey). Turned it on for the payment slip form only, so "Add photo or PDF" (and the picked file's preview) is centred; other forms unchanged.

## Outcome

- Impact: the slip upload looks intentional and centred.
