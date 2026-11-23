---
id: 0278
title: Create checker user Ahmed
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["users","checker","data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dev-users.ts
tests:
 - none
---

## Prompt

incharge k pas se bhi checker ko jaye gi na , agr incharge as a designer dega to , ? checker ka implennet hogya he ?

bnao checker user Ahmed Filing Checker  k nam se

## Response snapshot

Confirmed: every order submit (also an Incharge working as designer) goes to the Checker; no Checker user existed. Created staff user username filing.checker, name Ahmed, role Filing Checker (checker, filing), random password shown once to the owner (also viewable in Administration → Users). Added it to seed-dev-users for future dev seeding. One-off script deleted.

## Outcome

- ✅ Impact: Checker can log in
- 🧪 Tests: none
- 📁 Files: 1 + one user row
- 🔁 Next prompts: owner logs in as filing.checker
- 🧠 Reflection: did not run the full seed (it would reset other users' names/roles)

## Follow-up prompt

ab do orders hen dono ko designer k pas wapis bhejo mene whi se start krni he maeed testing

ok4

## Follow-up response

After ok: OR-1001-1 (was with Filing Incharge) → designer Hifza; OR-1001-2 (was with Filing Checker) → designer Hunain; both rev 2 → 1, pending cleared; deleted each "Submitted Rev 2" history row and their Rev 2 print_rev file rows (7 and 13). Files on \srv-1\F and the cloud artwork picture left as they are (cloud deletion not confirmed).

## Follow-up prompt

acha changing k bd usi nam se dubara file jaye gi to wo pehli wali replace ho jaye gi ?? qk ek order me last wali hi files rhe na ? aesa hi he

order ki fileki bt ho rhi he abho jo checker return krta he

## Follow-up response

Server folder is now one per whole Rev: "print-files-rev-1" for 1, 1.1, 1.2… (Checker / Incharge redos, and the all-sizes file after the test print); a customer's change (2) gets "print-files-rev-2". A fresh upload first deletes that Rev's folder on \srv-1\F (browser removeEntry, recursive), so only the latest set stays. Drop zone says "Replaces the files sent back before." Files: src/components/work/ShareUpload.tsx, src/lib/storage/share-client.ts (removeShareFolder).

## Follow-up prompt

local server pr rev nhi bnen na , replace ho jaye

## Follow-up response

No Rev folders at all: each order has one "print-files" folder (…\<code> - <title>\print-files\…); every fresh upload deletes it first and writes the new set. Server check now expects keys under that folder. Edge: the path has the designer's name, so if the order moves to another designer their folder is a new one (the old designer's stays).
