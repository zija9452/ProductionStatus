---
id: 0915
title: PWA vs kiosk, link and home screen
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","pwa","explainer"]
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

mene manifest app bnai to thi , wo app nhi hogi , link kb tk rhe ga? home screen bhi nhi aye gi kia ?

## Response snapshot

PWA (manifest) is for normal phones/iPads/PCs (Add to Home screen). On kiosk tablets there is no Android home screen at all: the secure browser opens the site full screen on boot, which looks like the app; installing the PWA isn't needed and not possible inside kiosk. Link stays as long as the Vercel project exists; if a custom domain is added later, Modify profile URL → Publish → Upgrade on Associated Groups. Manifest work not wasted (owner/other devices, icons, start page /app).

## Outcome

- ✅ Impact: owner understands kiosk vs PWA.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: reset tablet / deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
