---
id: 0391
title: Stage tabs, Packed waits for shortfalls
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["production","shortfall","tabs"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/production.ts
 - src/lib/domain/nav.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
 - tests/unit/production.test.ts
 - tests/unit/nav.test.ts
tests:
 - unit 453 passed
---

## Prompt

stitching , finishing, packed me bhi do tabs hon , jb tk shortfall me hen us k piece to wo packed se agy nhi jaye ga

(before: shortfall flow explained; "ok ise pending me rkho , dekhty hen" → the "19 pcs · 3 in shortfall · 16 moving" idea saved as pending in PROGRESS.md and memory)

## Response snapshot

Queue tabs All · Shortfall for every stage except Shipment (Test print tab only at Printing / Transfer / Cutting);
their separate Shortfalls sidebar item goes into the tab. planComplete: Packed cannot send to Shipment while the
order has an open shortfall ("… still open. It goes on to Shipment after they merge."); Shipment keeps the same check.

## Outcome

- ✅ Impact: no order leaves Packed with pieces missing
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
- "shipment me shortfall nhi ho skti na phr" / "yes" -> Shipment: no Shortfall button (reportsShortfalls) and no Shortfalls sidebar item.
- "admin packed ka wesi hi ui ho jese is role me di he hm ne" -> Admin on a waiting packed part: top button "Send to Shipment" (orange) opening a side panel (Cancel / Send at the top, required reason); the banner keeps only the status line.
- "role jesi ui and access dena he , jese link nhi tha folder server ka , small pic ki jga big pic , last me mockup , test print card nhi the" / "isi trha ... baki pd roles ko in admin" -> Admin on any order at a production stage (Printing to Shipment) gets that stage's panel: big approved mockup, no server folder / small picture, no Mockups / Test print / Customer files cards; chats and history stay for Admin. DispatchEarly link removed (top button instead).
- "chats option bhi nhi" -> no ChatPanel for Admin on production-stage orders (history kept).
- "ye bhi nhi , baki dekh lo na khud diff" (print / transfer lines) -> Admin on a production order now uses that stage's view for every field decision (view = r.at): Stage fields at Transfer / Cutting, previous stage date, no Test print Rev / Sent back / print / transfer lines from Receiving on, Printing's files box at Printing, no Note for you. History kept for Admin.
- "packed me mockup nhi aty bs designing tk rehty hen ... or shortfall tab dena he" -> Admin Production → <stage> pages: orders only (no All / Mockups / Orders chips) with the stage's tabs (All · Shortfall, Test print up to Cutting; Shipment plain list); sidebar counts now include Receiving and Shipment (COUNTED_PAGES from STAGES).
