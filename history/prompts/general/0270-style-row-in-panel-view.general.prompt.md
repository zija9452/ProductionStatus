---
id: 0270
title: Style row in panel view
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["work-panel","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc, eslint
---

## Prompt

admin incharge designer k pas jo view ata he cols ka , us me category k bd style ka bhi add kr do

## Response snapshot

Staff side panel field list (Admin, Incharge, Designer and other staff): "Style" row right after "Categories", each article's style in the same order ("–" for an article without one); hidden when no article has a style.

## Outcome

- ✅ Impact: style visible at a glance
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none

## Follow-up prompt

C:\Users\Administrator\Pictures\Capture.PNG idhr categories k brabr me ?

orside bar me bhi ?

## Follow-up response

Work list table: "Style" column right after "Categories" (unique styles of the request's articles, "–" if none; up to 220px then "…"). listRequests now selects request_item.neck_style as `styles`. Side panel keeps the "Style" row after "Categories". Files: src/lib/requests/queries.ts, src/components/work/WorkList.tsx. 322 unit tests pass.

## Follow-up prompt

C:\Users\Administrator\Pictures\Capture.PNG kahn aya he side bar me/

## Follow-up response

Cause: order lines (OR-…) have no neck_style of their own; it lives on their mockup article (source_item_id), so the Style row was hidden. getRequest now adds `style` to each item (own neck_style, else the source mockup article's) and the panel uses it; the list query's style column falls back the same way (SQL coalesce with the source row). Titles untouched (separate field). Checked on real data: OR-1001-1..4 now give Crew Neck Jersey 1 / Full Button Jersey / Shorts.
