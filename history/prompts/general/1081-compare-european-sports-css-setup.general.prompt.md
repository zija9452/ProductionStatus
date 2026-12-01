---
id: 1081
title: Compare European Sports CSS setup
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

check europeansports setting , and tell me the diff first

## Response snapshot

Compared D:\EuropeanSports\frontend\dashboard\frontend with this repo. Both use Next.js 16 (16.1.6 vs 16.4.6) and React 19, so JS framework is not the difference. Key difference is CSS: European Sports uses Tailwind 3.4 + autoprefixer (postcss.config.mjs, @tailwind base/components/utilities), which outputs plain CSS old Chrome understands. Production Status uses Tailwind v4 via @tailwindcss/turbopack (@import "tailwindcss"), which outputs modern CSS (@layer, oklch colours, color-mix) needing Chrome 111+; Chrome 87 ignores @layer blocks entirely, so all styles vanish. Options: update Chrome on tablets (recommended, no code change) vs make CSS old-browser friendly (downgrade Tailwind or add CSS post-processing) — bigger, riskier change. No code changed.
