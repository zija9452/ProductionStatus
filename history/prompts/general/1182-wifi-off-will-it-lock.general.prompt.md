---
id: 1182
title: Wi-Fi off, will it lock
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "wifi", "lockout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1182-wifi-off-will-it-lock.general.prompt.md
tests:
 - none
---

## Prompt

mene off kr dia he wifi , ye lock to nhi hoga na ?

## Response snapshot

If the Off is in Kiosk → Settings: no lock-out; it only hides the Wi-Fi button from staff; tablet's Wi-Fi still works and reconnects. Owner can still Home ×4 + password. Only risk: Home button Restrict, unknown password, or a Wi-Fi block in Restrictions. Asked to test now: Home ×4 → password → Settings → Wi-Fi visible → console Resume Kiosk.

## Outcome

- ✅ Impact: reassured with conditions + test.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: test result
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
