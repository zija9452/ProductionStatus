---
id: 1498
title: Invoice search bar sticky
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","invoices","responsive","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/portal/InvoicesView.tsx (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , when I scroll down the search bar and the chips goes up thats not fixed , if a person reaches 100 nmb , then want to search SO how he will be searching? same in desktop and mbl

## Response snapshot

Added a BAR class (sticky, bg-surface, z-10) to the search + date chips row on both portal Invoices tabs. Top offset: 0 inside the list's own scroll box on computers (>=1100px), 48px under the sticky top bar on tablets (821-1099px), 56px under the phone header (<=820px).

## Outcome

- ✅ Impact: Search and date filter stay visible while scrolling long lists, on all screen sizes.
- 🧪 Tests: tsc and eslint pass; not browser-tested.
- 📁 Files: InvoicesView.tsx
- 🔁 Next prompts: maybe the same on the staff Billing page on phones.
- 🧠 Reflection: Sticky offsets depend on which element scrolls at each width.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
