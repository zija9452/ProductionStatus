---
id: 1160
title: Kiosk URL and chooser reason
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "camera", "capture", "webview", "login-url"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1160-kiosk-url-and-chooser-reason.general.prompt.md
tests:
 - none
---

## Prompt

i deployed this app , and in chrome changes has been reflected , but in kiosk mode these changes are not working , and in kiosk mode i add url login , and i kept session 30 days , so login page assign users directly is not good , so in kiosk mode what url a paste there?? and just in kiosk mode why it is asking choose ??

## Response snapshot

URL: use https://jnsproduction.vercel.app/app — src/proxy.ts sends a visitor with no session to /staff/login, and a logged-in one straight to their work; with 30-day sessions the tablet opens the work page directly. Why the chooser only in kiosk: Chrome honours capture="environment"; the kiosk runs MDM Secure Browser (a WebView app) that shows its own chooser and ignores capture; the site can't change that. Options: A) in-page camera (getUserMedia live view + Take photo), no chooser, works in kiosk if camera permission is allowed (check with /camera-test.html Test 1); B) set the kiosk web shortcut to open in Chrome instead of MDM Secure Browser. Recommended A. If the wide camera box itself doesn't show in kiosk, restart the kiosk app to drop the old page.

## Outcome

- ✅ Impact: kiosk URL answered; chooser cause explained; options offered.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: user runs camera-test Test 1 in kiosk; build in-page camera
- 🧠 Reflection: WebView file chooser is app-controlled.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): in-page camera for Camera + Shipment Pictures
