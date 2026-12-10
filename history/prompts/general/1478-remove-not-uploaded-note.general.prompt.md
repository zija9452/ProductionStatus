---
id: 1478
title: Remove not uploaded note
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
 - src/components/ui/FilePicker.tsx
 - src/components/admin/ProductionAdmin.tsx
 - src/components/portal/PayProof.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (pass)
---

## Prompt

Not uploaded yet: it is sent when you save. remove

(after interrupting a payment-slip-only change) hr jga se remove kro ye line

## Response snapshot

Removed the "Not uploaded yet: it is sent when you save." line from the shared FilePicker (every form using it) and the similar "Not uploaded yet: they are sent when you save." from Production admin; dropped the interim saveNote option and the unused Note imports.

## Outcome

- Impact: the line no longer shows anywhere.
- Reflection: the first (rejected) edit had been written; checked the files before redoing.
