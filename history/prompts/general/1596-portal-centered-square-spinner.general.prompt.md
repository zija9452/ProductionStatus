---
id: 1596
title: Portal centered square spinner
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","loading","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/Loaders.tsx
 - src/app/(portal)/portal/layout.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/(portal)/portal/[tab]/new/page.tsx
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
 - src/components/requests/MockupWizardClient.tsx
 - src/components/requests/OrderWizardClient.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (6 files)
---

## Prompt

When I open the page in customer portal it shows Loadin message on top left side. Does it possible we show here a loading spinner which I am using in this app . A square spinner. Spinner Have to show in the middle of the page

(follow-up) is this in center ?

## Response snapshot

Added PageSpinner (the app's square orange Spinner, fixed in the centre of the screen, no text, click-through). Replaced the "Loading…" text fallbacks on the portal tab, request detail and new-request pages, and the mockup/order wizard loaders (the order wizard loader is also used on staff New order). Follow-up: changed from fixed (whole screen incl. sidebar) to absolute in main, so it centres in the content area; portal layout fallback (blank white main) now shows the spinner too.

## Outcome

- ✅ Impact: Portal pages load with a centred square spinner.
- 🧪 Tests: tsc ok, lint ok; not browser-checked
- 📁 Files: listed above
- 🔁 Next prompts: maybe same for staff pages
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
