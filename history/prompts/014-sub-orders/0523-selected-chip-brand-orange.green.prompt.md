---
id: 0523
title: Selected chip brand orange
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","chips","theme"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ListControls.tsx
tests:
 - npx tsc --noEmit
 - npx eslint src/components/ui/ListControls.tsx
---

## Prompt

chipselected agr hm color orange kr den , theme wala meri

## Response snapshot

FilterChips selected state now uses the theme's brand orange (border-brand bg-brand text-brand-ink, semibold); its
count badge is dark brand-ink with orange number (faint at 0); Shortfall alert stays red. Applies to all filter chips.
