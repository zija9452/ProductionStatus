---
id: 0142
title: Filter menu popover
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","filter","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/ListControls.tsx
 - src/components/admin/AdminList.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

is ki ye ui mjhe pasand nhi ayo he , koi or professional real world ui use kro , jo hoti he

## Response snapshot

Replaced the dropdown with FilterMenu (Shopify/Linear style): pill "⏷ Category ▼" opens a pop-over with its own search, options with counts and ✓ on the chosen one; when filtered the pill turns dark showing "Category: Basketball ✕" (✕ clears). Closes on outside click / Esc. Used wherever AdminList has filterLabel (Articles → Category, Styles → Article).

## Outcome

- Impact: professional filter UI
- Next: owner checks in browser
