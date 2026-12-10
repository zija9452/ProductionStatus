---
id: 1479
title: Remove reference field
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
 - src/components/portal/PayProof.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Reference / transaction no. (Optional) ye field bhi remove

## Response snapshot

Removed the "Reference / transaction no." field from the customer's payment slip form. The form is now amount, date, payment slip. The server still accepts an empty reference (kept optional in the database), and Admin's Check panel shows "–" for it.

## Outcome

- Impact: simpler form.
