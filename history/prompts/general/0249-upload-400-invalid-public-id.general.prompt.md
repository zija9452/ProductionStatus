---
id: 0249
title: Upload 400 invalid public id
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["bug","upload","cloudinary"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/storage/keys.ts
  - src/components/requests/uploads.ts
  - tests/unit/storage-paths.test.ts
tests:
  - npx vitest run
---

## Prompt

upload failed 400 q a rha he

Upload failed (400). style add krwane pe

## Response snapshot

Reproduced: Cloudinary returns 400 "public_id is invalid" when the file name has & # % (and ?). Cloud keys now replace those with "-"; upload errors now show the provider's message. Unit test added.

## Outcome

- Impact: style/pattern/any upload with such names works; owner retry.
