---
id: 0531
title: Scrollbar still jumps ask
stage: misc
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","scroll","debug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

me to still whi issue dekh rji hun q ?

## Response snapshot

Claude in Chrome tools not available, so could not see it. Explained the likely cause: the list's height is set by
script after the page shows; the server-sent first paint uses a guessed height (100dvh − 260px), so the bar starts
at a different place and moves once measured. Asked which page, whether it happens on first open / refresh /
scrolling more rows, and for a screenshot; offered the proper fix (page as a full-height column with the list filling
the rest via CSS, no measuring).
