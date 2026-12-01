---
id: 1098
title: Downgrade site to Tailwind v3?
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tailwind", "browser-support", "kiosk", "decision", "grammar"]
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

hm apni site ko hi agr tailwind v3 kr len /

## Response snapshot

English version ("What if we change our own site to Tailwind v3?"). Measured: 141 .tsx files with className; globals.css uses v4-only @import "tailwindcss", 2 @custom-variant (phone, rail), 2 @theme blocks; 71 uses of v4 (--var) shorthand; v4 renamed scales (shadow-sm/rounded-sm/blur-sm etc.) would silently shift look. Estimate ~1 day + checking every page; risk of visual breaks. Benefit: works on Chrome 87 tablets and old client phones (like European Sports). Recommended: now Plan B (kiosk opens in updated Chrome) to unblock tablets today; do v3 downgrade later only if old-phone clients are a real problem (or the "update browser" message). Asked user to choose. ADR suggestion offered.
