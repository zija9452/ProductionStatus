---
id: 1270
title: Users page error and admin privacy
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["bugfix", "privacy", "administration"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/admin/queries.ts
tests:
 - temp Playwright on 3100: Users loads with Offline sync column; 0 admin pages saved; Customers offline shows fallback; requests stop after the first save (0 in 30 s)
---

## Prompt

customer page , and users , employees page ,means kadministration me jitni bhi pages and links hen , wo sb ho jayen ge sync ?? lekin us me to confidential info he , or "C:\Users\Administrator\Pictures\Screenshots\Screenshot (93).png" net connected he but ye show ho rha he is page me

## Response snapshot

The Users page failed online because of my new "Offline sync" column: inside the sub-select, a bare "id" meant offline_op.id (uuid), giving "text = uuid". Fixed with "user"."id" and verified the SQL directly and on 3100. Confirmed Administration and Reports are never saved (0 cached, offline shows the fallback). The repeated POSTs in the screenshot were the first background save (server actions post to the current URL); measured 0 requests in the 30 s after it finished.

## Outcome

- ✅ Impact: Users page fixed; admin privacy confirmed by test.
- 🧪 Tests: temp e2e checks
- 📁 Files: queries.ts
- 🔁 Next prompts: Owner's ok for test passwords; continue testing.
- 🧠 Reflection: Raw SQL with Drizzle column refs in sub-selects needs table-qualified names; test every page touched.

## Evaluation notes (flywheel)
