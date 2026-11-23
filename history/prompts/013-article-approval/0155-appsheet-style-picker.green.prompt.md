---
id: 0155
title: AppSheet-style picker
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ui","dropdown"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/CatalogForms.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

bhai , ye dropdown app sheet wala nhi he , us me select categpry kr k kch nhi hota , empty hota he , search kro to neeche aty jaty hen mtlb type krne pr bhi or top pr create customer ka hota he button , wo round nhi hota box , us type ka chahiye he

## Response snapshot

SelectOrCreate rebuilt as an AppSheet-style picker: field opens a box with a square "+ Create …" button on top (becomes `Create "typed text"`), a search box, and the list below narrowing as you type (✓ on chosen, ↑ ↓ Enter, Esc / outside click closes). Create saves at once and selects; the new name shows even before the refreshed list has it (fixes the empty field after creating). Hidden input keeps the field required. Used for Category (Products, Styles) and Product (Styles).

## Outcome

- Impact: AppSheet-like choose/create
- Next: owner checks in browser

## Follow-up

Prompt: C:\Users\Administrator\Pictures\Capture.PNG choose category bhi nhi aa he likha hua , or isi me type kr skty hen typ[e k liye alg input mnhi hota he
Response: (screenshot: AppSheet field with "Search" placeholder and ▼) Picker is now a combobox: the field itself is typed into (placeholder "Choose a category" / "Choose a product", ▼ on the right), the list opens under it with the square "+ Create …" row on top; no separate search box. Escape / click away restores the chosen name.

Prompt: round blkl na kro edges ko yr jo search k liye open hoty hen
Response: the open list box and the "+" mark are square now (no rounding).

Prompt: style me category k edge ko or akm kro round ko
Response: picker field corners 6px → 2px (Category / Product in Styles and Products).

Prompt: C:\Users\Administrator\Pictures\Capture.PNG choose a category me double border and double border q a rhe hen .single kro ise
Response: field showed border + ring + global focus outline; now only one yellow border when open (ring and outline removed).

Prompt: ye choose a category ka color thora bright kro , or jb dropdown aye to us me shadow do
Response: placeholder lighter (muted at 60%); open list gets a deeper shadow (0 12px 32px, 18%).

Prompt: "C:\Users\Administrator\Pictures\Screenshots\Screenshot (1).png" is trha ka shadow
Response: (AppSheet Material menu) list box: no border, layered Material shadow on all sides, roomier rows (24px sides, 12px tall padding); create row with pencil icon in yellow, dark line under it. Text stays "Create category" / Create "typed".

Prompt: jo select kr li he cat or pro , us ko itna bold q kr dia he
Response: the field inherited the bold label font; now font-normal in the field and in list rows (chosen row keeps only the ✓).
