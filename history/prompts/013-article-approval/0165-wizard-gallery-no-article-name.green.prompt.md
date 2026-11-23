---
id: 0165
title: Wizard gallery and no article name
stage: green
date: 2026-11-03
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["wizard","admin","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
 - src/components/ui/SidePattern.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/lib/domain/request.ts
 - src/lib/requests/schemas.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - tests/unit/request.test.ts
tests:
 - npx vitest run tests/unit (270 passed)
---

## Prompt

customer ko jb me mockup me images dikhaty hen to box me koi padding he ? margin ?
remove kr do
jis view me front back likha he , us me bhi padding he >? or front back hta do , jo orange me likha he
mockup images me bht sari hen ye , sb pr clck kro to puri open ho jati he , ek niche choti wali image pr click kro to main pr ajaye wo , or main pr click kre to + icon jo a rha he zoom k liye
box ki height to fix rhe , aese jese professional me hota he e-commece me '
jb category , style or product save and edit k bd save krwaun to save hone k bd sidebar bhi to auto close ho jaye
article me name dene ka option an ho
uper team anme kafi he , hr article ka alg team name nhi hota , blke team name k sath category and style hi us ka nam ho jata he

## Response snapshot

Removed tile/pattern padding and FRONT/BACK badges; wizard mockup is a gallery (fixed-height main box h-64/sm:h-72, thumbnails switch main, main opens zoom viewer); Admin category/product/style/pattern panels close after every save; article Name field removed (client + server optional), article title = product · style (numbered when repeated), style saved as item name on submit.

## Outcome

- Impact: customer wizard simpler; titles like "Jersey · V-Neck"
- Next: owner checks in browser
