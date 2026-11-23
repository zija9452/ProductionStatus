---
id: 0212
title: Shortfall whole sheet selection
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shortfall.ts
 - src/lib/requests/shortfalls.ts
 - src/components/work/ShortfallForm.tsx
 - tests/unit/shortfall.test.ts
tests:
 - npx vitest run (314 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

complete sheet dikha do na jite pieces hen , us me ghi ek sleect kr le ga , piece to ek hi higa na ,

(mid-turn) Bad partBad part ye na aye , ye jb size select kr len , us kl neeche aye ;

## Response snapshot

- The size step was removed. Step 2 shows the article's whole sheet as a table, one row per piece, with all its columns and a tick.
- A ticked row gets a line right under it, "Which part is bad?", with Front / Back / Sleeve / Neck. There is no "Bad part" column any more.
- A piece already in a shortfall is grey, with "in S1".
- `validateRows` no longer takes a size. The shortfall's size is now the ticked pieces' sizes ("M, L"), and piece labels include the size.

## Outcome

- ✅ Impact: production ticks bad pieces straight on the sheet.
- 🧪 Tests: 314 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check.
- 🧠 Reflection: a single shortfall can now span sizes; `shortfall.size` holds a list.
