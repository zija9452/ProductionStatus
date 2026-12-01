---
id: 1172
title: Where Wi-Fi No, where keep Yes
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "wifi"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1172-where-wifi-no-where-keep-yes.general.prompt.md
tests:
 - none
---

## Prompt

ye lock to nhi hoga na ?? kahn se wifi no krna he , or kahn lazmi yes rkhna he ?'

## Response snapshot

Not locked out, as long as Home button = Allow and the Pause Kiosk Password is known (works offline). No: Production Kiosk → Modify → Kiosk → Settings (5.4): Wi-Fi = No, Add Wi-Fi Network = No. Must stay: Kiosk → Device Restrictions (5.3): Home button = Allow, Power Button = Allow; the separate left-menu Restrictions profile: don't touch Wi-Fi there. Test Home ×4 + password first. From TABLET_KIOSK_PLAN.md 256–286.

## Outcome

- ✅ Impact: exact No/Yes places given.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: user tests Pause Kiosk, then sets Wi-Fi No
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
