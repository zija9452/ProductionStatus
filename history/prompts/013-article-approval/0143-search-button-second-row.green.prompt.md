---
id: 0143
title: Search button with second row
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","search","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/ListControls.tsx
 - src/components/admin/AdminList.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

nhi na , ye search k sath nhi he yr , is trha nhi chaioye he , k search ka button ho , or button pr click kren to ek jga category select kr sken , dusre input me article ka nam dal sken
(mid-turn) search or reset button bhi na ho ,
(mid-turn) ye search button left pr hi kr do , or ye button open ho to second me open ho or input k liye ek dropdown k liye

## Response snapshot

Articles and Styles tabs: no search box/pop-over; a "Search ▼" button on the left (after + New, with a count badge when filters are applied). Clicking opens a second row under the toolbar: dropdown (Category / Article, with counts) and name input (Article name / Style name) side by side, filtering live; no Search/Reset buttons. When the row is closed, applied filters show as chips with ✕ (Clear all for 2). Other admin lists unchanged.

## Outcome

- Impact: search UI as owner described
- Next: owner checks in browser

## Follow-up

Prompt: search ko bhi article ki trha shape me kro
Response: Search button now uses the same Button shape/size as "+ Article" (default variant, rounded-md); dark border while open or filtering, count badge kept.

Prompt: search k bd jo icon he v wala ,use remove kr do
Response: removed the ▼/▲ arrow from the Search button.

Prompt: search me counting bhi nhi aye
Response: removed the applied-filters count badge from the Search button (dropdown option counts kept).

Prompt: categories me bhi counting na aye
Response: removed counts from the search row dropdown options (Category / Article).

Prompt: or search me ye alg se border na do us k input ka outer wala ,
Response: removed the bordered box around the search row; only the dropdown and the name field remain.

Prompt: seach ki jga cancel a jaye jb open ho to
Response: while the search row is open the button reads "✕ Cancel"; Cancel closes the row and clears both fields.
