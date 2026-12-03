---
id: 1261
title: Every page first 50 saved
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "warm", "confirmations", "shortfalls", "appsheet"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/warm-lists.ts
 - src/lib/offline/details.ts
 - src/lib/offline/activity.ts
 - src/components/offline/OfflineSession.tsx
 - src/components/work/ConfirmationList.tsx
 - src/app/(staff)/app/work-actions.ts
 - specs/019-offline-sync/research.md
tests:
 - measured: first open 180 items ~253 s; second open 19 s, no re-download
---

## Prompt

jo inbox me hen wo to complete puri details save hoti he na ??
confirmation , test print , mockup , approved rush, or ders in k or test print , ye sb agr inbox me hon ge to complete details saved ho rhi he ??
or every page pr 1-50 ki complete edtails saved ho na
(Confirmations / Shortfalls in Inbox) in ko bhi yes kro
secondtime to jo bs change hua he wo hi sync hon ge , ya again sb kch ??
but in app sheet , may be data stored in encryted or hash ?

## Response snapshot

Explained which inbox items were saved (all request rows yes; confirmations, inbox shortfalls and rows beyond 50 no). Built warmAllLists:
- first 50 of every page, the work page fully (≤400), all shortfall lists, open confirmations;
- ConfirmationList opens from the saved copy;
- a non-redirecting offlineListPage, so a dual-role user is never moved;
- the whole job counts as syncing, with a 10-minute cap for this job.

Measured on Admin: first open 180 items ~4 min (one-time), second open 19 s with nothing re-downloaded. Answered AppSheet encryption from official docs plus a community note, with sources.

## Outcome

- ✅ Impact: Every page's first 50 + confirmations + shortfalls available offline; change-only refresh proven.
- 🧪 Tests: measurements
- 📁 Files: see list
- 🔁 Next prompts: Owner retests on 3100; T065; deploy decision.
- 🧠 Reflection: Reused list actions could redirect; background jobs need quiet variants.

## Evaluation notes (flywheel)
