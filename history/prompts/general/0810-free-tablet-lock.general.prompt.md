---
id: 0810
title: Free tablet lock options
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","tablet","pwa"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0810-free-tablet-lock.general.prompt.md
tests:
 - none
---

## Prompt

free chahiye he completely

## Response snapshot

Free options. On Android, use built-in app pinning with "ask for PIN before unpinning", a screen-lock PIN only the owner knows, and Stay awake / a long screen timeout. On iPad, use Guided Access with its own passcode. The key point: pin the installed app, not Chrome. A pinned Chrome lets staff type any URL, while the installed app (it needs a manifest) has no address bar. Limits: pinning ends on restart, so the owner must re-pin; a Wi-Fi or charging issue needs the owner. Offered to build the manifest, icons and start page now.

## Outcome

- ✅ Impact: guidance only, no code change.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: owner approves building the manifest and start page.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
