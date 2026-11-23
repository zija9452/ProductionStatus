---
id: 0213
title: Shortfall parts from mockup
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","parts"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shortfall.ts
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/ShortfallForm.tsx
 - tests/unit/shortfall.test.ts
tests:
 - npx vitest run (314 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

part me mene parts rkhen hen saved krwaen to hen jo customer ne mockup sdelect klia tha us k parts hen yr wo hio show krwao , apne pas se kch bhi na karwao

(mid-turn) hn dekho k is order ka mock kia tha or us mock ka parts kia the ,wo hi show krwao

## Response snapshot

- New `itemParts(requestId)`. For each order article it finds the mockup article it was made from (`sourceItemId`).
  - It takes that product style's parts as saved in Admin (`productsById(...).parts[style]`).
  - If none are saved, it falls back to the parts the customer described on that mockup.
- The form's "Which part is bad?" shows only those parts. The fixed Front/Back/Sleeve/Neck list is not used here.
- The server accepts only those parts.

## Outcome

- ✅ Impact: the part choices match the product the customer chose.
- 🧪 Tests: 314 pass (+1 part check).
- 📁 Files: listed above.
- 🔁 Next prompts: browser check with MR-1001's articles.
- 🧠 Reflection: the old child-shortfall form still uses the fixed parts list.
