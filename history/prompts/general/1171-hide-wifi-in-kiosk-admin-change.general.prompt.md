---
id: 1171
title: Hide Wi-Fi in kiosk, admin change
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "wifi", "pause-kiosk"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1171-hide-wifi-in-kiosk-admin-change.general.prompt.md
tests:
 - none
---

## Prompt

wifi pass necessary ?? in kiosk mode ? actually the issue is k we dont want to provide wifi change in kiosk mode , but when we exit in kiosk mode so we can change password , is it possible ?? means that completely locked na ho, k phr wifi na ho to lock hi hojaye

## Response snapshot

Yes. Kiosk profile → Settings (Device Settings app): Wi-Fi = No, Add Wi-Fi Network = No → Save → Publish → Upgrade; staff then see no Wi-Fi option. Admin changes Wi-Fi by exiting: Home 4 times → Pause Kiosk Password (checked on the tablet, works with no internet) → Android Settings → Wi-Fi → new network → back to kiosk with console Actions → Resume Kiosk (needs the new Wi-Fi). Keep Home button = Allow (needed for Home ×4) and don't block Wi-Fi in the separate left-menu Restrictions profile. Test Pause Kiosk (T9) on the tablet first, while Wi-Fi is still visible. Spare: console Device Access Recovery Key if the password is forgotten. From TABLET_KIOSK_PLAN.md lines 262, 280–281, 468–470, 503.

## Outcome

- ✅ Impact: plan to hide Wi-Fi from staff without locking admin out.
- 🧪 Tests: none (T9 on tablet advised first)
- 📁 Files: PHR only
- 🔁 Next prompts: test Pause Kiosk; update guide table rows 280–281 if adopted
- 🧠 Reflection: the guide's "Wi-Fi always Yes" was a safety rule; Pause Kiosk gives the same safety.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
