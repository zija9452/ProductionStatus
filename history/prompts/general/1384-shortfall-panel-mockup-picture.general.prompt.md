---
id: 1384
title: Shortfall panel shows mockup picture
stage: general
date: 2026-12-05
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shortfall","mockup","offline"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/ApprovedMockup.tsx
 - src/components/work/ShortfallList.tsx
tests:
 - tsc clean; eslint clean on changed files
---

## Prompt

jb shortfall create hoti he to mpckup ki image nhia ti ? jese prder me ati he? mockup ki image ayen , designer k pas neeche or pd k pas uper jese order me ati he

or ye bhi order ki trha off me show nhi hogi , jis trha order me likha ata he wesa aye ga

## Response snapshot

Added orderMockupPic (queries.ts): the shortfall's article approved mockup picture with its revision band, as the
order's. ShortfallDetail now carries `mockup` and `mockupTop` (production stages, or Admin on one at a stage → top;
filing team / Admin otherwise → under the details). ApprovedMockup's picture moved into a shared MockupPicture used by
both. Offline: the app-wide handler (lib/offline/pictures.ts) shows the same "No internet connection · Picture will
show when online" picture as on an order. Not checked in the browser yet.
