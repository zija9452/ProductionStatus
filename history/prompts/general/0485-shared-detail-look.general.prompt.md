---
id: 0485
title: Shared side panel detail look
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "consistency", "shipment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/Detail.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/ShortfallList.tsx
 - src/components/work/Shipments.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (pass)
---

## Prompt

is ki ui and font thk kro , jese mene prev me sode bar me use kiye hen wo krho na , code consistency he ya nhi project me , or agr nh he to q nhi h ??

## Response snapshot

Answer: not consistent. The order/shortfall panels' label→value rows (`F`) and section heading (`Sec`) were private copies in WorkList and ShortfallList, so the Shipment screens got their own styles. Moved them to src/components/ui/Detail.tsx (DetailList 150px labels 15px, F, Sec mono uppercase heading, TH/TD table classes as the order's Shortfalls table); WorkList and ShortfallList import them; the opened shipment, its item, the order details and the form's lines table now use them (green mono codes like Order #).

## Outcome

- ✅ Impact: Shipment panels look like the other side panels; one source for the look
- 🧪 Tests: tsc, eslint, unit tests
- 📁 Files: see list
- 🔁 Next prompts: owner visual check
- 🧠 Reflection: look for the existing panel pieces before styling a new panel

## Follow-up prompt

oder ref ko width zyada do

## Follow-up response

Lines table: Order ref is the widest column, at least 300px (the table scrolls sideways if the panel is narrower).

## Follow-up prompt

is ki ui me partial ko to fix kro  , k agr width brhaun kam krun to order ref ki ho na , qk yhi zyada bara ho skta he partal to whi width le ga

## Follow-up response

Lines table: Qty sent, Shipment ID, Is partial? and › are as wide as their words (w-px, no wrap); only Order ref grows and shrinks with the panel (at least 200px).

## Follow-up prompt

or kam kro by default width order ref ki , mtlb zyda kro partial ki thori

## Follow-up response

Is partial? column fixed at 128px; Order ref's minimum lowered to 160px (still the one that grows/shrinks).

## Follow-up prompt

40% me > ye q hide ho rhe hen ?

## Follow-up response

At 40% the five columns plus padding were wider than the panel, so the table scrolled and › went off the right edge. Lines table now uses px-3 cells, Is partial? 96px, and Order ref has no big minimum (it wraps when narrow), so all columns incl. › fit a 40% panel.

## Follow-up prompt

padding kia he hr cell ki ?

## Follow-up response

Lines table cells: 12px left/right, 8px top/bottom (px-3 py-2). Other side panel tables (TH/TD): 16px left/right, 8px top/bottom (px-4 py-2).

## Follow-up prompt

12 px ko 8 kr do

## Follow-up response

Lines table cells now 8px on every side (px-2 py-2).

## Follow-up prompt

12 hi kr do

## Follow-up response

Back to 12px left/right (px-3), 8px top/bottom.
