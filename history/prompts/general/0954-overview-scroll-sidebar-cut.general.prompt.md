---
id: 0954
title: Overview scroll sidebar cut
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["css", "layout", "cacheComponents", "bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/globals.css
tests:
 - next build (CSS compiled, selector kept)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , jb kisis or page se overview page pr a kr scroll kr rhi hun to ye q a rha he ?

## Response snapshot

Screenshot: after client navigation to Overview and scrolling, the dark sidebar ends partway and the page background ends at one screen. Cause: next.config has cacheComponents: true, so the previous route stays in the DOM hidden (React Activity, display: none !important); its list's [data-fill] still matched `main:has([data-fill])`, fixing <main> at 100dvh, so the Overview content overflowed and the sticky sidebar's grid cell was one screen tall. Fix: the list-page rules in globals.css now only match a visible [data-fill] (not hidden itself or inside a display:none ancestor). Confirmed React hides with setProperty("display","none","important") and the built CSS keeps the selector. Not verified in the browser.

## Outcome

- ✅ Impact: Overview after navigation should scroll normally with full sidebar
- 🧪 Tests: build OK
- 📁 Files: 1
- 🔁 Next prompts: user hard-refreshes and retests
- 🧠 Reflection: cached hidden routes can leak into :has() layout rules

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): build PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
