---
id: 0139
title: Side panel to right edge
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","layout","panel"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/AppShell.tsx
 - src/components/ui/DataTable.tsx
tests:
 - tsc, eslint pass
---

## Prompt

padding wese hi kr do , bs view me wo padding side se na aye , mtlb pura cover le wo
(asked: right edge vs full-height drawer) → "Right kinare tak"

## Response snapshot

Page padding back to 22px / 14px. With a row open on screens ≥1001px, the list box takes -22px right margin, no right border/rounding, so the side panel reaches the screen edge. Applies to Admin lists, Work lists and Shortfalls.

## Outcome

- Impact: wider side panel flush with the edge
- Next: owner checks
