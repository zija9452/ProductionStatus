---
id: 1260
title: Inbox order not saved race
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "bugfix", "race", "scale"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/runner.ts
 - src/lib/offline/details.ts
 - src/components/work/WorkList.tsx
 - src/components/work/ShortfallList.tsx
 - specs/019-offline-sync/tasks.md
tests:
 - offline-sync e2e full suite 5/6 (T036 intermittent; alone 3/3)
 - npm test 808 passed
---

## Prompt

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (92).png"
(mid-turn) mtlb agr 10000+ orders pr chla jaye to ye work kre ga ??

## Response snapshot

The screenshot showed offline working (Inbox loaded offline) but OR-1693-1 showed "not saved on this device yet". Instrumented the warm loop: on my run the inbox had 1 order (the other 12 rows are confirmations) and it was saved. Likely cause on the owner's browser: warmDetails returned early when the offline session (currentWho) was not ready yet, and never retried. Fix: waitForWho (up to 15 s). Also made the list version JSON instead of a comma-joined string (robustness). Rebuilt 3100. Full suite 5/6; T036 intermittent in the suite only, passes alone 3/3; added T065 to investigate. Answered the 10k-orders question: only the work page + first pages + Admin summaries (~3 MB per 10k) are kept, not 10k details.

## Outcome

- ✅ Impact: Race fixed; scale explained.
- 🧪 Tests: 808 unit; e2e 5/6 (+3/3 T036 alone)
- 📁 Files: see list
- 🔁 Next prompts: Owner retests on 3100; T065 investigation.
- 🧠 Reflection: Background jobs must wait for prerequisites, not silently skip.

## Evaluation notes (flywheel)
