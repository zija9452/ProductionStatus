---
id: 1128
title: Step 5a kiosk profile web shortcut
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "profile", "web-shortcut"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1128-step-5a-kiosk-profile-web-shortcut.general.prompt.md
tests:
 - none
---

## Prompt

next

## Response snapshot

Step 4 assumed done. Gave Step 5 part A (of 3): Device Mgmt → Profiles → Create Profile → Android → name Production Kiosk, type MDM Profile → Continue; skip Passcode page (no Save) → Kiosk in left list → Configure Single App Mode → + Add web shortcut with full field list (J&S Production, https://jnsproduction.vercel.app/app, MDM Secure Browser, Refresh button, Site Permission Yes, Copy/Paste Yes, Full Screen Yes, Desktop Site No, Clear Cookies/Cache Restrict, Orientation User Controlled) → Allowed apps → Web Shortcuts tab → J&S Production (not Self Service in Apps tab) → Auto-Refresh No → Pause Kiosk Password 6–8 chars on paper. Do not Save yet; part B next (restrictions + settings).

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: Step 5 part B.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
