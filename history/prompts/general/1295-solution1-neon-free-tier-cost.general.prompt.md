---
id: 1295
title: Solution 1 Neon free tier cost
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkbiotime", "neon", "vercel", "firestore", "cost", "architecture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

solution 1, but the problem is we have neon db in free tier , so because of this analogy free tier woud be finished and we have to pay more . for notifications we used firestore as signal listener

## Response snapshot

Agreed the concern is real: Neon Free = 100 CU-hours/project/month, scale to zero after 5 min; a check every minute that touches Neon keeps it awake 24/7 (~730 h x 0.25 CU = ~182 CU-h) -> over the limit. Also Vercel Hobby cron runs only once a day, so the poller can't live on Vercel. Fix: run a tiny poller on the same always-on cloud server as ZKBioTime; it asks ZKBioTime locally every minute (no Neon), keeps its "last seen" mark locally, and only when new punches exist sends them to our app -> Neon write + Firestore signal (same pattern as notifications). Neon wakes only when punches happen; in working hours it's awake anyway from staff using the app. Nights with no punches cost nothing. Monitor Neon usage the first week.

## Outcome

- ✅ Impact: Solution 1 made free-tier friendly
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: confirm Vercel plan; dealer cloud install
- 🧠 Reflection: figures from Neon/Vercel docs Nov 2026; actual usage must be measured
