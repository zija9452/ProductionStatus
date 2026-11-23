---
id: 0134
title: Less rounding on list view
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/DataTable.tsx
tests:
 - none
---

## Prompt

view ki rounding kam kro thori

## Response snapshot

List + side panel box (and full-screen panel) corner radius rounded-xl (12px) → rounded-lg (8px), in the shared DataTable, so every list in the app.

## Outcome

- Impact: slightly squarer list/panel view everywhere
- Next: owner checks
