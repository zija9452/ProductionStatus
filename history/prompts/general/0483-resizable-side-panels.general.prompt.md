---
id: 0483
title: Resizable side panels app-wide
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/PanelResizer.tsx
 - src/components/ui/DataTable.tsx
 - src/components/work/StageTop.tsx
 - src/components/admin/CatalogForms.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

<||> aese wala arrow a rha he or khud adjust ho rhi he ye side panel ki width , aese rkh skty hen whole app pr ?

(mid-turn) by default 30 percent rhe width , or max 70% kr sken

## Response snapshot

New PanelResizer: a <||> handle on every side panel's left edge (DetailPanel everywhere, the work detail drawer in StageTop) on wide screens. Drag to resize; the list beside follows (width is a CSS variable). Default 30% of the screen (at least 360px), max 70%. Width remembered in this browser (localStorage, wrapped in try/catch); double-click resets. The create side panel opens beside it at the panel's current width. The wide Shipment add form has its own width variable.

## Outcome

- ✅ Impact: user-sized side panels across the app
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: see list
- 🔁 Next prompts: owner check
- 🧠 Reflection: one CSS variable keeps panel and list grid in step

## Follow-up prompt

alg se icon na lgao , wo bs hover krne pr hi ata he aesa , jo k arha he ,thk h

## Follow-up response

Removed the drawn <||> pill; the left edge shows only the browser's resize cursor on hover, as the owner wanted.

## Follow-up prompt

min 35% rkh do

## Follow-up response

Side panels start at 35% of the screen and can't be dragged below 35% (or 360px); max stays 70%.

## Follow-up prompt

40%

## Follow-up response

Default and minimum side panel width now 40% of the screen (360px at least); max 70%.

## Follow-up prompt

65% max

## Follow-up response

Side panels can be dragged to at most 65% of the screen (min 40%).
