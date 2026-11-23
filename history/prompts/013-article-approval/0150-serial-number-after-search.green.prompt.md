---
id: 0150
title: Serial number after search
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","table","search"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/AdminList.tsx
tests:
 - tsc, eslint pass
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG search krwane pr searial nmb isi trha ayen ge kia ??

## Response snapshot

S.No showed the place in the whole list (2, 4, 5 after a search). AdminList now renumbers the S.No column over the rows shown, so results read 1, 2, 3…

## Outcome

- Impact: correct serial numbers after search/filter in every Admin list
- Next: owner checks
