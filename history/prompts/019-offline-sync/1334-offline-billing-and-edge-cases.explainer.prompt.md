---
id: 1334
title: Offline billing and edge cases
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "billing", "neon", "vercel", "edge-cases"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

(earlier, before compaction) or shortfall chip bhi ? qk idhr a kr sb merge ho jata he na ?

(The question about the chip was rejected by the user; no change was made.)

ok , ab billing or edge cases btao offline rkhne k k wo sync hita he every 24 hrs me?

## Response snapshot

It is not once in 24h. The background save (OfflineSession.tsx warm):
- runs 5 s after opening, every 15 min while the tab is shown and in use, and after every sync;
- each run first makes one small "has anything changed?" call (the pg_stat stamp);
- if nothing changed and the last full save was within 24h, it stops there;
- the 24h is only a safety net, a full re-check once a day.
The bell does the same small check every 5 min.

Billing:
- when nothing changed, one small Vercel call and one tiny Neon query;
- a hidden or idle (15 min) device sends nothing, so Neon can sleep at night;
- the first save after login is the heavy one; after that only changed orders are downloaded.

Edge cases:
- any change by anyone moves the stamp, so in busy hours most checks do run the list step (still only changed details download);
- Neon may reset its counters when it sleeps: that causes one extra check, not a missed one; an exact coincidence is covered by the 24h net;
- an idle or hidden tab does not save, so offline data can be older (see "Last sync");
- items not seen for 7 days are deleted, and Log out wipes everything;
- an order taken away from the user is removed on the next online check; while offline the old copy stays;
- the background save has no cross-tab lock (only the sync runner does): two tabs starting together can both download once.

## Outcome

- ✅ Impact: Explained the real schedule (15-min check, not 24h) and the cost and edge cases.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe add a cross-tab lock to warm(); Packed shortfall chip still undecided
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
