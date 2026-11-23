---
id: 0563
title: Shortfall search in top bar center
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall", "ui", "top-bar", "search"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
 - src/components/ui/ListControls.tsx
 - src/components/work/ShortfallList.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

what if agr me search bar ye top pr dun nav bar k ?? ye thk he na ? qk top pr kch bhi nhi he
top center me
nhi na , hm likhe den ge , search shortfall , isi trha hr page ka name a jaye ga na , ya jo cheez ho udhr ?
ok

## Response snapshot

Added an empty `#topbar-center` slot in the staff top bar (hidden on phone). New `TopSearch` portals the page's search there; on phone it stays inline. Shortfalls uses it with placeholder "Search shortfall"; list toolbar now has "+ Create shortfall" left and chips below. Other pages unchanged.

## Outcome

- ✅ Impact: Shortfalls search in top bar centre; reusable for other pages
- 🧪 Tests: typecheck pass
- 📁 Files: AppShell.tsx, ListControls.tsx, ShortfallList.tsx
- 🔁 Next prompts: owner browser check; move other pages' search
- 🧠 Reflection: none
