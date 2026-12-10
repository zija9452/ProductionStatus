---
id: 1482
title: Center add file text
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui","uploads"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/parts.tsx
 - src/components/ui/FilePicker.tsx
 - src/components/portal/PayProof.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Add photo or PDF text bola tha ye , box nhi

## Response snapshot

Misread the previous ask (centred the box). Reverted the dashed centred area (FilePicker `center` removed). Centred the text inside the add-file tile itself (text-center, tight line height, small side padding), so a two-line label like "Add photo or PDF" sits in the middle; applies to every add-file tile.

## Outcome

- Impact: label centred in its box.
