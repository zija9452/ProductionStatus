---
id: 1396
title: Main picture jumps during upload
stage: general
date: 2026-12-07
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["designer","upload","main-picture","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ActionBox.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/work/ActionBox.tsx (pass)
---

## Prompt

or jb designer test print ya mockup pics upload krta he to us me ek main hoti he pic , mene first wali ko main rkha then submit click kia , to 100% upload hui wo pic or usi pr main rha , then isi trha dusri pic 100% upload hui or us dusri pr main a gya , jb k main mene pehli wlai ko bnaya tha , isi trha teesri or next ki sb images pr hua , or end me first one pr hi wapis main agya , main pic to thk rhi , lekin ye ui confusing he , ise fix kro

## Response snapshot

Cause in ActionBox mainOf: with no "Make main" click, mainPick[id] is undefined and `mainPick[id] === u.draftId` was true for any picture not uploaded yet (draftId undefined). So while Submit uploaded them one by one, "Main" showed on the first picture still waiting; when all were uploaded nothing matched and it fell back to the first. The saved main was right (computed before the uploads). Fix: only look for the pick when there is one, else the first picture.

## Outcome

- ✅ Impact: "Main" stays on the chosen (or first) picture during Submit uploads.
- 🧪 Tests: tsc + eslint pass.
- 📁 Files: 1 changed.
- 🔁 Next prompts: check on the designer's Upload & submit with 3+ pictures.
- 🧠 Reflection: undefined === undefined matches; guard optional keys before comparing.
