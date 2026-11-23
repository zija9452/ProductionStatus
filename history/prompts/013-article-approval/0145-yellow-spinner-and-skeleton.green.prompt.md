---
id: 0145
title: Yellow spinner and list skeleton
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","loader","skeleton"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/Loaders.tsx
 - src/components/admin/AdminList.tsx
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

page pr loader spinner aye yellow color ka , theme k color ka , or half se bhi kam white box me loading likha na aye , loader aye , or peecha ka bg thora blur ho jaye page ka , or jb list ho rhi ho load tb sirf jes european sportsme hen na , use follow kr lo

## Response snapshot

New Loaders.tsx: Spinner (theme yellow ring, no box/text) and ListSkeleton (EuropeanSports-style animate-pulse grey blocks for toolbar + table rows). After save/delete the Admin list blurs slightly (backdrop-blur) with the yellow spinner centered on screen. Staff page Suspense fallbacks (Administration, customer tabs, work pages) and WorkList first load show the skeleton instead of "Loading…".

## Outcome

- Impact: consistent loaders like EuropeanSports
- Next: owner checks in browser
