---
id: 0390
title: Previous stage date and Receiving tabs
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["production","lists","panel","receiving"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/production.ts
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
 - src/components/work/StageTabs.tsx
 - src/lib/domain/nav.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - unit 453 passed; live check of doneAts; tsc + eslint clean
---

## Prompt

cutting ko btane ki need nhi he k transfer kis pr hua test print or order or printing kis pr , whn se side panel se ye remoe

or hr role me prev date chle , mtlb printing k bd transfer pr printing date aye , cutting pr transfer ki date aye , then isi trha agy

(mid-turn) received me bhi whi 2 tabs hon ge all , shortfall ,

## Response snapshot

Cutting panel: no print / transfer lines. Every stage after Cutting: list starts with "<previous stage> date"
(Cutting date at Receiving, Receiving date at Stitching, … Packed date at Shipment) from doneAts (latest
"<Stage> completed" per action, one sub-select), and the panel's details show it under Order #. Transfer / Cutting
keep their Print date / Transfer date. Receiving queue: tabs All · Shortfall (no Test print tab; its Shortfalls
sidebar item moves into the tab like Printing / Transfer / Cutting).

## Outcome

- ✅ Impact: each stage sees when it got the order
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
- "ye choti pic remove kr k bari wali lgao , link htao , or niche se mockup or test print k card remove kro" (Receiving panel) -> every stage after Printing (and Camera) uses the lean panel: no print files box / small picture, the big approved mockup, no test print or customer files cards.
- "remove on receiving , also back , test rev" (pasted print / transfer lines) -> from Receiving on, the panel hides Test print Rev, Sent back and the print / transfer lines.
