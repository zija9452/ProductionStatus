---
id: 0570
title: Test print not in Orders chip
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["chips", "test-print", "lists"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/lib/requests/schemas.ts
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

to chip order pr q counting a rhi he ?

C:\Users\Administrator\Pictures\Capture.PNG , is me dekho ab kia ghlti he ?

ok

## Response snapshot

Found 2 faults in the Filing Incharge Inbox. First, one test-print order was counted in both Orders (1) and Test print (1). Second, a Mockups chip showed for Filing. Fixes:
- An order whose test print is still running is no longer under the Orders chip. On the server, `tp: false` keeps orders whose testPrint is none or approved, and the total is order - tp. In the browser, fltOk does the same. Orders count = all - mockups - test print. The All chip is unchanged.
- WorkList gets a new `only` prop, set from the page's filter.type. On a Filing list the Mockups chip shows only when a mockup was sent there for review. On a Mockup list the Orders and Test print chips are gone.

## Outcome

- ✅ Impact: no double count; Filing has no empty Mockups chip
- 🧪 Tests: typecheck pass
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
