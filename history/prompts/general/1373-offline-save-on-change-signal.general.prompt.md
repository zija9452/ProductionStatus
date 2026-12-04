---
id: 1373
title: Offline save on change signal
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline","sync","firebase","realtime"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/offline/OfflineSession.tsx
 - src/app/(staff)/app/layout.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx eslint on changed files (clean)
---

## Prompt

jo offline mode he is project ka , us me hota ye he k sync tb hota he jb net ja kr aye ya first login pr, isi trha 2 mint pehle sync hua tha , or kam chl rha he entries ayi thi jo k sync nhi hui thi or net chla gya , to new entries show nhi ho rhi hen offline mode me ,

hm q check kren , bs koi entry aye to ho jaye na whi bs sync ?

firebase ki limit to hot nhi hogi agr roz k 100+ orders ya entries rhi ?? or kro ge kia pehle short plan

## Response snapshot

Cause: the background offline save ran only on open, after own sync, and every 15 minutes, so entries made by others in between were never saved before the internet dropped. Fix: OfflineSession now listens to Firebase change signals (the "admin" signal, which every move/new entry already rings, plus the account's bell signals) and saves ~10 s after a change, at most once a minute per device, one save at a time; signal-triggered saves run even on an idle kiosk (DB is awake anyway). No new Firestore writes; reads grow by about changes x devices, well under the free 50k/day for 100+ orders/day. Typecheck and lint clean; not committed.

## Outcome

- ✅ Impact: offline copies stay within ~1 minute of the server while online
- 🧪 Tests: tsc + eslint clean; not tested on a device yet
- 📁 Files: OfflineSession.tsx, staff layout.tsx
- 🔁 Next prompts: test on a tablet (make entry on another device, turn Wi-Fi off after ~1 min, check offline)
- 🧠 Reflection: reused the existing signal system instead of polling, per user's push preference
