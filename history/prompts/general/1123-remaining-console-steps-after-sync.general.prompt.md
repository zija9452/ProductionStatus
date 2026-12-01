---
id: 1123
title: Remaining console steps after sync
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "guide", "steps"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1123-remaining-console-steps-after-sync.general.prompt.md
tests:
 - none
---

## Prompt

mene kjust acc bnaya he or app sync krwa di , ab or ?? step by step

## Response snapshot

Account + Managed Google Play + app sync done. Gave the remaining steps in order from TABLET_KIOSK_FRESH_START.md: (1) check apps in App Repository (Self Service + WebView, Chrome optional); (2) A3 group Production Tablets, Static; (3) distribute each app to the group (Silent, Download Immediately, Restrict uninstall); (4) Camera + Photos permission on Self Service; (5) A5 kiosk profile with web shortcut, restrictions, settings, Save → Publish, associate to group; (6) A6 QR template; then Part B ADB without reset and Part C tests. Asked to report after each step / send a screenshot if stuck. Grammar fix given.

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: confirmation per step, then Part B.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
