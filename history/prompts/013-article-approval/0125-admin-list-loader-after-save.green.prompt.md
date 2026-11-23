---
id: 0125
title: Admin list loader after save
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ux","loader"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/AdminList.tsx
tests:
 - tsc, eslint (pass); not tried in browser
---

## Prompt

jb me add category krti hun to 1 -2 sec k liye wo nhi ati , load hoe me time le rhi he , page refresh pr ja rha he , to loader bhi to ayen na , isi trha sb me yhi issue he , q ?
(interrupt) nayi list ane tk saving opr rkhna best practice nhi he , wo saved ho gyi he , ye yhi tk tha tha , jb new list fetch ho tb tmhe screen pr loader dena chahiye he
(mid-turn) kia best practice thi dono case me ?

## Response snapshot

Cause: action saves then server refresh() re-reads the section (1-2 s); form closed before new rows came. Fix in AdminList: form toasts and closes as soon as saved; the list dims with a "Loading…" chip until the refreshed rows arrive (rows reference changes; 10 s cap). Applies to every Admin list using useRun. Explained best practice: optimistic row (useOptimistic) is best; list loader is the common next best; holding the form is also used but less clear.

## Outcome

- Impact: visible loader on all Admin lists after save
- Next: owner tries in browser
