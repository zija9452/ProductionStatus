---
id: 0928
title: Factory reset steps, first tablet
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","factory-reset","qr","enrollment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - TABLET_KIOSK_PLAN.md
tests:
 - none
---

## Prompt

reset ka btao ?? ye wala dusre tablets k liye rkh len ge , abhi reset ki permiit mil gyi he

## Response snapshot

Reset permitted for the first tablet; ADB kept for others (plan status updated). Warned: Samsung account still on tablet → Settings reset asks its password (Reactivation Lock), and after reset Google FRP if Google account remained; so remove Google account first and know Samsung password (or get OTP). Detailed: Settings → General management → Reset → Factory data reset → Reset → PIN → Delete all → (Samsung password) → restart ~5-10 min → Welcome screen 6 taps → Wi-Fi → QR Production Tablets QR → accept screens → kiosk → login camera → rename.

## Outcome

- ✅ Impact: reset path guided with lock warning.
- 🧪 Tests: none
- 📁 Files: TABLET_KIOSK_PLAN.md
- 🔁 Next prompts: reset result / photo
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
