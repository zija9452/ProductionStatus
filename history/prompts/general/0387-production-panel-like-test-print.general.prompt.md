---
id: 0387
title: Production panel like test print
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["incharge","production","ui","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ProduceTop.tsx
 - src/components/work/QuickForward.tsx
tests:
 - unit 453 passed; tsc + eslint clean
---

## Prompt

order me bhi designer se le kr cuttig tk ka flow same hi rhe ga , same ui and same flow , kia same he ?? siwae artwork dene k ,. or jo designe rtest print bnaye ga by default whi aye ga incharge k pas ,

C:\Users\Administrator\Pictures\Capture.PNG , button ui , ye same nhi he , or ye pic bhi , mjhe ui bhi same chhaiye he , dekho us me , or pucho , dont hallucination , discuss edge cases

(answers: button orange like test print; keep the picture for the Incharge; production panel like the test print)

## Response snapshot

Send to production / Release / Reuse buttons: orange (primary) and the same height as Send test print. Production
side panel like the test print one: "Send to" Printing / Cutting boxes (one choice for the part's articles), Machine
box, no note when sending on (the back asks why), title shows the file Rev (printVersion), main button "Send to
Printing" / "Send to Cutting". Picture kept for the Incharge.

## Outcome

- ✅ Impact: one look for test print and full order hand-overs
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check; commit
- 🧠 Reflection: asked three questions before building, as the owner asked

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
- "Sent To Production ," (asked where) -> panel main button always "Send to production" / "Release to production".
- "uper wali changes revert kro , mene bs button ko change krna tha , small letters me likha th , use first word capital krna tha bs" -> panel main button back to "Send to Printing / Cutting"; the top button reads "Send To Production".
- "font inc" -> Send To Production top button text 12px -> 14px.
