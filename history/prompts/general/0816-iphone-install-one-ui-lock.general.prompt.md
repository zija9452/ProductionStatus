---
id: 0816
title: iPhone install and One UI lock
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["pwa","ios","kiosk","tablet"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/layout.tsx
 - public/icons/apple-touch-icon.png
tests:
 - npx tsc --noEmit (pass)
 - curl /staff/login shows apple-touch-icon and apple-mobile-web-app meta tags
 - curl /manifest.webmanifest has no theme_color
---

## Prompt

ye app iphone pr nhi chle gi ? install hogi ?? or one ui kese krun solid , k pd workers kch na use kr sken na back ja sken, or manifest still color wala a rha he q ?? change default nhi kia he kia ?

## Response snapshot

- iPhone / iPad: installs through Safari (or Chrome on iOS 16.4+) → Share → Add to Home Screen. Added appleWebApp metadata (capable, title, default status bar) and a 180px apple-touch-icon. To lock it, use Guided Access.
- Samsung One UI: Pin app with "Ask for PIN before unpinning", a lock PIN, no notifications on the lock screen, Stay awake, and USB debugging off. Back inside the app only moves between app pages and cannot leave the pinned app.
- Colour: the served manifest has no theme_color (checked with curl). The phone keeps the manifest it installed, and Chrome refreshes it slowly. Uninstall, clear the site data in Chrome, then reinstall; the change must also be deployed if the phone uses the live site.

## Outcome

- ✅ Impact: installs properly on iOS; device-lock steps given.
- 🧪 Tests: tsc pass, tags verified.
- 📁 Files: see list
- 🔁 Next prompts: deploy and reinstall on devices.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
