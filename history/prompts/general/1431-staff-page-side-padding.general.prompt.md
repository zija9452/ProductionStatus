---
id: 1431
title: Staff pages less side padding
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["layout", "staff", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
 - src/components/ui/DataTable.tsx
 - src/components/requests/OrderWizard.tsx
tests:
 - tsc, eslint (no browser test: user's rule)
---

## Prompt

staff pages me desktop pr zyada padding he left right se , kam kro'

## Response

Page side padding became one CSS variable --page-x on <main>: staff 12px (was 22px), customer pages 22px; phones unchanged (8px). The top bar, the DataTable side panel bleed and the order form's sticky bottom bar use the same variable so they stay lined up.

## Outcome

- ✅ Impact: more room on staff pages
- 🧪 Tests: tsc, eslint
- 📁 Files: listed above; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: tie bleed margins to one variable, not a repeated number

(screenshot) pehle to revert kro jo kia, and mene idhr kaha tha jo white page he... / ye blue side

Response: reverted, then (blue marks = the white page left/right padding) staff page side padding set to 10px via --page-x (customer 22px, phones unchanged); top bar, DataTable side panel and order form bar follow it.

nhi hua , mazeed kam , 0 kr do

Response: staff --page-x set to 0px.

still gap he , mltb ghlt jga kam kr rhe ho kia ?

Response: yes, the condition was wrong: staff layout also sets surface, so staff got 22px. New AppShell prop sidePad (CSS var --page-x on main); staff layout passes sidePad="0px"; customer pages default 22px.

0 nhi 12 kr do

Response: staff sidePad="12px".
