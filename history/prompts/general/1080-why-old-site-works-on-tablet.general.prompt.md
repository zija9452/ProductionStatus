---
id: 1080
title: Why old site works on tablet
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "chrome", "tailwind", "explainer", "grammar"]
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

but my prev site europeanspirts are working fine on this tablet , why just this site ??

## Response snapshot

Grammar fix. Explained: each site is built with different tools; the previous site likely uses older tools (e.g. Tailwind v3 / older framework) that support old browsers like Chrome 87, while this app uses Next.js 16 + Tailwind v4 which require Chrome 111+ (modern CSS like @layer/oklch/color-mix). Analogy: new Word file on old Word. Making this app support Chrome 87 means downgrading Tailwind and rewriting styles — big change, not recommended; updating Chrome is free and needed for security anyway.
