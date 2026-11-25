---
id: 0760
title: Login panel glow, not watermark
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["auth", "login", "design"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/auth/AuthFrame.tsx
tests:
 - Chrome screenshots 1366×636 and 1600×900, no console errors
 - npx tsc --noEmit (clean)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , ye bg logo still aesa hona chahiye he ? kia ye ghlt nhi lg rha he ? is ko perfect kro k kese kahn hona chhaiye he

## Response snapshot

Yes, it was wrong: on a short screen (~636px) the faint logo rose behind the third point and its star and "SPORTSWEAR" clashed with the text; its place moves with the screen height. Removed the watermark (the logo is already at the top of the panel) and gave the panel a soft J&S-orange glow in the bottom-right corner plus a thin orange line on top: nothing can collide at any height. Checked at 1366×636 and 1600×900.

## Outcome

- ✅ Impact: clean brand panel at every screen height.
- 🧪 Tests: screenshots checked; typecheck clean.
- 📁 Files: src/components/auth/AuthFrame.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: check designs at short laptop heights, not only 768+.

## Evaluation notes (flywheel)

- Failure modes observed: decoration positioned from the bottom collided with content on short screens
- Graders run and results (PASS/FAIL): visual PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null

## Follow-up prompt

orange ko kam kro  or top pr orange border ko remove kro , or logo ko text k beech gap kam do

## Follow-up response

Glow lowered from .22 to .10 opacity, the orange line on top removed, the panel logo 6px from "J&S SPORTSWEAR" (was 12px). Checked at 1366×636.
