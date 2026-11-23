---
id: 0623
title: Phone page overflow fix
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["mobile", "navbar", "overflow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - none (manual check on phone)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG  , C:\Users\Administrator\Pictures\Capture1.PNG , C:\Users\Administrator\Pictures\Capture2.PNG , ye dekho teeno me diff

## Response snapshot

Screenshots: in Capture.PNG the phone top bar is cut at the top (page shifted up), and all three show an empty strip
on the right, so the page is wider than the screen. Cause: under 640px `main` has 8px padding (max-sm:p-2) but the
page top bar (INBOX) is pulled out by 14px (max-sm:-mx-3.5 -mt-3.5), 6px past each side and 6px over the header. The
page can then pan a little, so the sticky header looks like it moves. Fix: max-sm:-mx-2 max-sm:-mt-2 in AppShell.tsx.

## Outcome

- ✅ Impact: the page fits the phone width; the header should no longer shift
- 🧪 Tests: none; needs a check on a real phone
- 📁 Files: src/components/ui/AppShell.tsx
- 🔁 Next prompts: if it still moves, look for other wide elements
- 🧠 Reflection: the screenshots showed the overflow strip; look at evidence before guessing

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): fixed header if still moving
