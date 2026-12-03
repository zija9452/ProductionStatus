---
id: 1257
title: Wi-Fi off dev test explained
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "testing", "service-worker", "bugfix"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/connectivity.ts
 - src/lib/offline/details.ts
 - src/lib/offline/actions.ts
 - src/sw/sw.ts
tests:
 - repro Admin Orders→Inbox on dev and prod (no issue)
 - healthy page HTML scan for error markers (8 pages, none)
---

## Prompt

in admin account when i navigate the pages , go to the order page and back to the inbox page , so the page shows internet connection page error , offline syncing are not working ?
(mid-turn) pura account hi off mode me chle ga na >?? ya nhi ??
(mid-turn) hua kia he ??
"C:\Users\Administrator\Pictures\Screenshots\Screenshot (86).png" , "...(87).png" , "...(88).png" see , ye a rha he wifi off krne pr
(mid-turn) kia hua he ? kia krna he ??

## Response snapshot

Could not reproduce the navigation issue on dev or prod. Fixed a real bug: any server error during detail load marked the app offline; now only real network errors do (isNetworkError). The screenshots showed localhost:3000 (dev: SW disabled) with Wi-Fi off, which cuts the local server from Neon, so pages render the app's error screen. Found a real risk: a 200 error-screen page could overwrite a good saved copy. The SW now saves only pages without error markers (data-dgst / __next_error__ / error text; 8 healthy pages checked, none have them). Rebuilt; 3100 is up. Explained how to test: use localhost:3100, keep Wi-Fi on, DevTools Network → Offline; the real Wi-Fi-off test is on the tablet after deploy. Explained that all pages work offline for every account, buttons offline only for production now, others in later phases.

## Outcome

- ✅ Impact: Two robustness fixes; owner knows how to test correctly.
- 🧪 Tests: repro scripts (no issue); marker scan
- 📁 Files: see list
- 🔁 Next prompts: Owner tests on 3100 with DevTools Offline; deploy decision; T064 / later phases.
- 🧠 Reflection: A local server needs the internet for Neon, so Wi-Fi off is not a tablet-offline test.

## Evaluation notes (flywheel)
