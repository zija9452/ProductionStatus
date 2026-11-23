---
id: 0253
title: Articles picker hides after first
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup-wizard","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
tests:
 - tsc, eslint
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG sb se pehle ye top pr wese hi nazar aye , jb customer select kr len koi style to ye hide ho jaye , phr add another article pr click kre tb nazar aye , bina ye show kiye k kia add kr lia he

## Response snapshot

Top "Articles" panel (category chips + tiles) shows only while no article is added; after the first is picked it hides and "+ Add another article" opens the pop-up. Pop-up shows no added state at all (removed "Added · tap to add again"). Removing every article brings the top panel back.

## Outcome

- ✅ Impact: one clear place to pick at a time
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: hide on first article added (style is chosen on its card right after)
