---
id: 1176
title: Where not to restrict Wi-Fi
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "wifi", "lockout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1176-where-not-to-restrict-wifi.general.prompt.md
tests:
 - none
---

## Prompt

or kahn wifi restrict nhi krna he ? tm samjh nhi rhe , ye lock ho jaye ga na phr

## Response snapshot

Two different places: (1) Kiosk → Settings Wi-Fi = No only hides the Wi-Fi icon from staff inside the kiosk; Android Wi-Fi keeps working, saved Wi-Fi reconnects by itself, and after Pause Kiosk the normal Android Settings → Wi-Fi works. Safe. (2) Do NOT restrict Wi-Fi in the far-left "Restrictions" profile (device-wide Wi-Fi rules), and don't push a Wi-Fi profile that blocks changes; that blocks everyone including the owner = the lock-out risk. Proof test before relying: turn Wi-Fi off/router off, Home ×4 → Pause Kiosk Password must work without internet; then Settings → Wi-Fi.

## Outcome

- ✅ Impact: clarified safe vs unsafe place.
- 🧪 Tests: offline Pause Kiosk test advised
- 📁 Files: PHR only
- 🔁 Next prompts: test result
- 🧠 Reflection: user's worry is lock-out; lead with the yes/no answer.

## Evaluation notes (flywheel)

- Failure modes observed: earlier answers didn't address the lock-out worry directly enough
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
