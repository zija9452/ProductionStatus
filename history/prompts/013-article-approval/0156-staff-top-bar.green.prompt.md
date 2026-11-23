---
id: 0156
title: Staff top bar with page name and bell
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","layout","navigation"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/AppShell.tsx
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/app/(staff)/app/office-folder/page.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

uper k bell icon ko fix kro , udhr top me page ka nam de do ,
(mid-turn) notification bell icon bht neeche he , thora uper krna ise , just like a navigation ka hota he lekin bs hmy fix krna he , niche se shadow aye ga
(mid-turn) shadow aye , border na aye , or kam kro is ki up and down ki padding ko

## Response snapshot

Staff pages get a navigation-style top bar (AppShell `topBar`): page name left (menu item of the open page), bell right; sticky at the top on computers, 48px tall, soft shadow under it, no border. Big page headings removed from staff pages (no duplicate name); role and page description kept as one small line.

## Outcome

- Impact: fixed top bar on staff pages
- Next: owner checks
