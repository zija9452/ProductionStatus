---
id: 0320
title: Friendly not found pages
stage: general
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["404","not-found","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/NotFoundScreen.tsx
 - src/app/not-found.tsx
 - src/app/(portal)/portal/not-found.tsx
 - src/app/(staff)/app/not-found.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on new files (pass)
---

## Prompt

404
This page could not be found. koi page na mile to ye ana best practice he ?

(mid-turn) sirf deletenhi , 404 page k liye bhi

## Response snapshot

Not best practice. Added NotFoundScreen (same look as the error page): "Page not found", one generic line (removed or
wrong link), one button back. Portal → "Go to my requests" (/portal), staff → "Go to the dashboard" (/app), rest →
home. Covers every 404, not only deleted requests. Staff unknown /app pages already redirect to the role's page.
