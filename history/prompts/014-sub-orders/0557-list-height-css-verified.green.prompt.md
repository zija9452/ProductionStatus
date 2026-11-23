---
id: 0557
title: List height CSS, verified in Chrome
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
 - temp Playwright check in installed Chrome (inbox, shortfalls, printing; 1440 and 900 wide; with side panel)
---

## Prompt

ab ti horizontal scroll bar hi nhi a rha he', sb se last me a rha he ,gadhe ho tm

best practice kia he is ko handle krne ki ? wo lga do

ary bhae, revert kr dobs
ye jitni bhi exp kiye tm ne is pr

hn , ab loading pr andaza q a rha he >?

## Response snapshot

Reverted every scroll-bar change on request. Explained best practice: list pages sized by CSS (screen-tall page, list fills the rest, scrolls inside), no JS measuring. On "hn", re-applied the CSS approach and this time checked it in the installed Chrome with a temporary Playwright script (deleted after): /app/inbox, /app/shortfalls, /app/production/printing — page height equals screen (860), list box ends at 857 (3px strip), the 200-order inbox scrolls inside, same with the side panel open and at 900px width.

## Outcome

- Impact: side scroll bar at the bottom from the first paint; no page scroll; no jump.
- Tests: tsc, eslint clean; Chrome measurements as above.
- Files: DataTable.tsx, StageTabs.tsx, globals.css
- Next prompts: owner check in own browser; 200 TEST orders still in dev DB.
- Reflection: verify in a browser before handing over layout changes.

## Evaluation notes (flywheel)

- Failure modes observed: earlier handed over an unverified CSS change
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, Chrome checks PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
