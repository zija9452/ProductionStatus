---
id: 0154
title: Style own patterns, visible save error
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","styles","patterns","migration","bug"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0039_style_own_patterns.sql
 - drizzle/meta/0039_snapshot.json
 - drizzle/meta/_journal.json
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/lib/requests/products.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/lib/domain/nav.ts
 - src/components/admin/AdminList.tsx
 - src/components/admin/NamedAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - tests/unit/admin-schemas.test.ts
tests:
 - npm test (274 passed); tsc, eslint pass
---

## Prompt

pattern hr kisi k alg alg hon ge , purane nhi show hon ge , ye hr ek cheez prev se connected he , or unique ki trha rhe gi , pattern ka tab hi hta do, or style add krna chah rhi hun lekin nahi ho rha he na hi koi error a rha he k q nhi huaa

## Response snapshot

Each style now has its own patterns typed on the style (style.patterns text[], migration 0039; part_ids dropped; no styles existed). Patterns tab removed; old `part` table kept (2 test rows "54 t4t", "nbkh") until owner says to delete. Style form: numbered list of patterns with ✕ and a name box + "+ Add" (no repeats). Silent save fixed: error now shows right above Save (it was only at the top of the long form, e.g. "Add the main size spec."), button shows "Saving…", and useRun turns a thrown server call into an error message.

## Outcome

- Impact: patterns per style; save problems visible
- Next: owner retries adding a style; decide on dropping `part` table

## Follow-up

Prompt: pattern me add + ek hi line me kro
Response: "+ Add" button no longer wraps (shrink-0, whitespace-nowrap), stays on one line beside the pattern name box.

Prompt: C:\Users\Administrator\Pictures\Capture.PNG is me sb heading ek jesi kho , pattern kch zyada bold he , or mockup pattern size specs , kch zyada choty
Response: all Style form headings now the same small grey label as Category/Product/Style: "Patterns" no longer bigger/black; "Mockup patterns" and "Size specs" are short headings with their hint ("One is main…") as a light line under the files.
