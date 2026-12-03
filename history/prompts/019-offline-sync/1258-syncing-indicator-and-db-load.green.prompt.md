---
id: 1258
title: Syncing indicator and DB load
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "sync-button", "performance", "db-load"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/activity.ts
 - src/lib/offline/details.ts
 - src/lib/offline/db.ts
 - src/components/offline/OfflineSession.tsx
 - src/components/offline/SyncButton.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/ShortfallList.tsx
 - src/sw/sw.ts
 - specs/019-offline-sync/research.md
tests:
 - measured Syncing… duration on 3100 (first ~85 s, second ~7 s)
---

## Prompt

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (89).png" ,"...(90).png"
so they're saved. jb tk ye ho rha he , to syncing likha aye na , k pta chle k ho rha he sync , or loader chlta rhe
why ? details would be saved every 10 minutes ? just ne na ho to pendind seq nmb jayen na , baki to net hoga hi ?
problem kia he or is ka solution kia he ? short me btao , roman urdu me ,
or ye hr 2 mint bd sync ho rha he ? is se to db me req zyada jayen gi ek hi wakt me

## Response snapshot

- **Screenshots:** the server log showed "Error connecting to database: fetch failed", i.e. Wi-Fi was off on the PC.
- **"Syncing…" + spinner while saving for offline:** asSyncing counter; the SW replies through a MessageChannel when page saving finishes; a Sync tap still works meanwhile.
- **Owner's challenge:** explained that details must be saved before the internet drops. Changed saving to only new or changed orders (ver = stage/Rev/last action), one at a time; pages every 15 min instead of 2 (on open and after a sync too).
- **Measured:** first open ~85 s, second ~7 s. Parallel saving gave no gain (Next runs server actions one at a time).
- Answered in short Roman Urdu as asked. Recorded R8a; 3100 rebuilt.

## Outcome

- ✅ Impact: Visible syncing state; DB load cut sharply.
- 🧪 Tests: duration measurements
- 📁 Files: see list
- 🔁 Next prompts: Owner tests 3100 with DevTools Offline; deploy decision.
- 🧠 Reflection: The owner's DB-load instinct was right; change-based saving beats timers.

## Evaluation notes (flywheel)
