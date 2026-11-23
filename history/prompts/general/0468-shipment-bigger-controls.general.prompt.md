---
id: 0468
title: Shipment forms bigger controls
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

baray kro button and input ki height zyada kro

## Response snapshot

Shipment form and Shipment items sidebar: every input/select 48px tall with 15px text, N/Y buttons 48px, "+ New" full width 48px, Cancel/Save bigger (44px; top of the items sidebar full size).

## Outcome

- ✅ Impact: larger, easier controls like s1–s3
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
