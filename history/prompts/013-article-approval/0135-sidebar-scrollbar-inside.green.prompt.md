---
id: 0135
title: Sidebar scrollbar inside sidebar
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
 - src/components/ui/AppShell.tsx
tests:
 - none
---

## Prompt

ye side bar ka scroll bar sode bar k anda rkro , aesa lg rha he k wo page kla scroll bar he

## Response snapshot

Added `.sb-scroll` (thin scrollbar, sidebar line colour on transparent track, inset thumb in WebKit) to the desktop sidebar and the phone drawer, so it reads as part of the dark sidebar, not the page scrollbar.

## Outcome

- Impact: sidebar scrollbar blends into sidebar
- Next: owner checks
