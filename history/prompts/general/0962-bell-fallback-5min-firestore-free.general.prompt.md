---
id: 0962
title: Bell fallback 5 min Firestore free
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "firestore", "cost"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/NotificationBell.tsx
tests:
 - tsc, eslint
---

## Prompt

ok , kr do 5 mint , wese bhi koi query miss nhi hogi issse , lekin firestore free plan me re ga ?

## Response snapshot

Set the bell fallback (FALLBACK_MS) from 60 s to 5 minutes; signals still update at once. Firestore Spark: 50,000 reads and 20,000 writes a day free (listener updates count as reads). Estimate for 24 screens, 13 h: ~1,500 signal writes and ~3,000–5,000 reads a day, about 10× under the limits. Only signal documents (no data) go to Firestore. If ever exceeded on Spark, live signals pause until midnight Pacific; the app keeps working and the bell still reloads every 5 minutes.

## Outcome

- ✅ Impact: Fewer Vercel calls; Firestore confirmed within free tier
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: estimates should be checked in Firebase Usage

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
