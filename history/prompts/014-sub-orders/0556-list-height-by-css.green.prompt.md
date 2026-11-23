---
id: 0556
title: List height by CSS, no jump
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","datatable","scroll","css"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
 - src/components/work/StageTabs.tsx
 - src/app/globals.css
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

admin ib me 200 orders dalna
(usi ki copies)

scroll bar bht uper he screen se , is ki height kam kro jo bototm pr ise fix kia hoga'
or kam

loading pr to uper he , yr wo itni buri ui uper neeche ho rhi he loading pr q ?

ok , lekin jb andaza hi nhi he to us wakt scroll abr dena hi q he ?

nhi ye fix thk nhi he , whi css wala lga do

## Response snapshot

Made 200 dev copies of OR-1001-3 (OR-1004-3 … OR-1203-3, "TEST" title) with a temp script, then deleted it. Bottom strip cut to 3px. Cause of the jump: the list height was measured by JS after the server-rendered page showed a guessed height. Owner rejected hiding the bar until measured; replaced measuring with CSS: on screens ≥ 821px, `main:has([data-fill])` is exactly 100dvh with 3px bottom padding, every box between main and the list becomes a flex column passing the height down, DataTable's grid gets one stretching row, and the list box (DataTable / FitStack) is height 100%. Phones keep a page that scrolls.

## Outcome

- Impact: horizontal scroll bar at the bottom from the first paint on every list page; no JS measuring.
- Tests: tsc and eslint clean; no browser run — owner to check list pages (with and without the side panel).
- Files: DataTable.tsx, StageTabs.tsx, globals.css
- Next prompts: owner check; risk that a page with a side-by-side wrapper around a list needs an exception.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
