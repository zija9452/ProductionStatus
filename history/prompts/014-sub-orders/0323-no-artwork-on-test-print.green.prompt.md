---
id: 0323
title: No artwork on test print
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","artwork","order-designer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ActionBox.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

ok , jb test print hoga order to us me hm artwork nhi dety hen

## Response snapshot

Order designer's Submit asked for an artwork picture always (client-only rule; server needs any file). Now
`needArt = isO && !inTestPrint(testPrint)`: during a test print the Artwork box is hidden and not required, only the
print files; after the test print is approved, the full-size submit asks for the artwork again.
