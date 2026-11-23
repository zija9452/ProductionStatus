---
id: 0137
title: Sidebar scrollbar brighter
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","sidebar"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/app/globals.css
tests:
 - none
---

## Prompt

good , but bht zyada gray me chli gyi he bright kro scroll bar kro

## Response snapshot

Sidebar scrollbar thumb from --sbline (dark grey) to --sbmuted (light beige-grey #B9AFA6); hover/WebKit hover to --sbfg (near white).

## Outcome

- Impact: scrollbar clearly visible on dark sidebar
- Next: owner checks
