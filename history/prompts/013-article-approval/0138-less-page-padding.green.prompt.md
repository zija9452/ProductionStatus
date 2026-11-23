---
id: 0138
title: Less page padding
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","layout"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/AppShell.tsx
tests:
 - none
---

## Prompt

page ki padding kam kro , ya view ka box hi remove kr do

## Response snapshot

Chose the smaller change: main content padding 22px → 14px (desktop), 14px → 10px (phone). List box kept.

## Outcome

- Impact: more room for lists on every page
- Next: owner checks; box can be removed if still wanted
