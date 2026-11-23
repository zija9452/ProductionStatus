---
id: 0118
title: Plan categories and parts from Excel
stage: plan
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["catalog","category","parts","plan","excel"]
links: {spec: null, ticket: null, adr: null, pr: null}
files: []
tests: []
---

## Prompt

ok , mjhe mockup me article se pehle categories bhi add krwane hen , "C:\Users\Administrator\Downloads\All Category and Available Products for Shahmeer.xlsx" is me jo categories hen or un k products , isi trha se , then is k bd ek parts ka section bhi ho , jo k me front back righand left sleeve neck , is trha se dikha skti hun , ye sb me add kro administration acc se , btao kese hoga

## Response snapshot

Plan only (no code). Read the Excel: 29 rows, Title (Sports Uniform / Sports Apparel) → Category (20 sports + 9 apparel) → Products (newline list). New `product_group` (Category) table above today's `category` (Article); Article gets `group_id`; new per-article Parts list (Front, Back, Right sleeve, Left sleeve, Neck…) replacing fixed front/back/right/left/other in the mockup wizard. Admin: Categories section, Article form gets Category dropdown + Parts chips; one-time Excel import. Edge cases raised: sports were removed 2026-10-27 (this brings them back as categories), article names are unique but repeat across categories (Arm Sleeves, Softball = Fastpitch), apparel rows have no product list, Excel "Mockup 2D/3D, Patterns, Specs" columns. Asked owner 4 questions before building.

## Outcome

- Impact: plan only, awaiting owner answers
- Next: build after owner confirms
