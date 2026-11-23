---
id: 0564
title: All staff searches in top bar
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "top-bar", "search"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
 - src/components/ui/ListControls.tsx
 - src/app/(staff)/app/layout.tsx
 - src/components/work/WorkList.tsx
 - src/components/admin/AdminList.tsx
 - src/components/admin/CustomersAdmin.tsx
 - src/components/admin/CustomerSizeSpecs.tsx
 - src/components/work/AfterApprovalChanges.tsx
 - src/app/(staff)/app/new-order/customer-pick.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

jhan jahn searchhe , whn whn uper le jao , customer k nhi bs

## Response snapshot

Top bar centre slot now only on staff (`topSearch` prop on AppShell; customer portal off). TopSearch moved into WorkList (orders/mockups/stage queues), AdminList plain search (placeholder "Search <add-button word>", Customers "Search customer", size specs "Search size chart"), After approval, New order customer pick. One search per top bar: first list takes the slot, others stay inline. Left in place: Search-button lists (articles/styles), search inside side panels/wizard, phone.

## Outcome

- ✅ Impact: staff page searches in top bar centre
- 🧪 Tests: typecheck pass
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
