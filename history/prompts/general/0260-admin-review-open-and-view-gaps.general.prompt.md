---
id: 0260
title: Admin review open, view gaps
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","admin","work-panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/components/admin/CustomersAdmin.tsx
 - src/components/admin/UsersAdmin.tsx
 - src/components/work/ShortfallList.tsx
tests:
 - tsc, eslint
---

## Prompt

admin review me jo bhi ho to sidebar open hoty hi wo by default open ho jaye na ,

admin pr bhi view cols me gap do thora or , or ye sb cols ek trhga hen sb acc pr , to consistent gap rkhna sb jga

## Response snapshot

Admin side panel: articles waiting for the Admin's review (articleTurn) open by default, along with articles with a customer change request. View label/value lists: Customers and Users view (Admin) and Shortfall list now use the work panel's spacing (150px label column, gap-x-5, gap-y-4), same on every account. Customer wizard review summaries left compact (stack on phones).

## Outcome

- ✅ Impact: review articles open; consistent view gaps
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 4
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: "admin review" read as articles awaiting Admin review in the panel
