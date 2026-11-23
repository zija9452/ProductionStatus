---
id: 0157
title: Side panel sticky under top bar
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","panel","layout"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/DataTable.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG is me dekho k sidebar uper se cut ho rhi he , side bar ko d=fix krna he na , k wo uper k navigation k bd se hi open ho jese pic em he , or sode bar ka jo head he wo fix rhe , andar ka scroll kre ,

## Response snapshot

The right detail panel scrolled up under the top bar. On screens ≥1001px it is now sticky at top 48px (just under the bar), full remaining height, its head (title ‹ › ⤢ ✕) fixed and only the body scrolls. Removed overflow-hidden on the list grid (it blocked sticky).

## Outcome

- Impact: panel no longer cut off
- Next: owner checks
