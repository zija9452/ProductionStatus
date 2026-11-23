---
id: 0273
title: List headings always, orders-only stages
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","work-list","production"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx vitest run (322 passed), tsc, eslint
---

## Prompt

all acc pr ye search all , Order #    Type    Order name    Customer    Now with    Status    Categories    Style ye heading to fix rhe , is k bd agr zero hon to zero order ya jo abhi a rh ahe wo hi aye , or mockup printing se nhi hoty , ye to kam nhi in ka , ya isse agy walo ka

## Response snapshot

Work lists on every account: the search bar and column headings always show; with nothing in the list the table shows the page's empty message under the headings (was only an empty box); a search with no result shows "No match." under the headings. Production stages (Printing and later): no All / Mockups / Orders chips (mockups never reach them); search stays.

## Outcome

- ✅ Impact: consistent list layout; stages see only what is theirs
- 🧪 Tests: 322 passed
- 📁 Files: 2
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
