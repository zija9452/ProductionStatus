---
id: 0617
title: Add-on last time files path
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["add-on", "reuse", "share-path", "order-panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/storage/share-paths.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ShareUpload.tsx
 - src/components/work/ActionBox.tsx
 - src/components/work/ProduceTop.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/order-flow.test.ts
tests:
 - tsc --noEmit clean; eslint clean on changed files; vitest 675/675
---

## Prompt

addon me reuse file ka option hta do na , bs path de do ,  k last time ye files use hui thi , wo bhi last me , or kisi lik me hide kr k

1.ok 2. sirf path a jaye , jahn last time us ki files gyi thi , qk kbhi usb to kbhi local srrver use krte hen 3. meri samjh nhi aya he ye , file k bina koi order nhi hota na , server me kch to dety hi hen na tbhi to order agy jata he sawal: hn dono ko,

## Response snapshot

- Filing Incharge no longer gets "Reuse files" on an add-on (assign only); reuse UI removed from ActionBox and ProduceTop.
- Order panel ends with a "Last time files · OR-xxxx" link; it opens the earlier order's print-files folder path, built from the saved share_root (USB or \\srv-1\F), with Copy path. Shown to Filing Incharge and Filing designers.
- commonFolder moved to share-paths (shared); PathLine extracted from FileSummary and reused.

## Outcome

- ✅ Impact: add-ons always go through a designer, with the old folder path at hand
- 🧪 Tests: typecheck, lint, unit
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check; e2e "add-on reuses files" spec is now outdated (parked with e2e update)
- 🧠 Reflection: server "reuse" move branch left in place (never offered now) so old history lines still read right
