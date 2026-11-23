---
id: 0349
title: Camera account flow plan
stage: plan
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","camera","photographer","role","flow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read src/lib/domain/order-flow.ts)
tests:
 - none
---

## Prompt

test print me designing depart k ane k pas ek or account bnao photgraphy or camer aka , jo k hm mbl me login rkhen ge , or wo pic le klr admion ko sent kre ga , to req cutting k bd do jga jaye gi , ek designing me ek mbl me , is ka flow kia rkhna chahiye he ??

## Response snapshot

Today: Cutting → Filing Incharge ("Test print done") → Incharge sends photos to Admin → Admin → customer. Proposed:
Cutting → Camera (new role, phone) with a copy/notice to the Filing Incharge; Camera shoots with the phone camera,
picks main, "Send to Admin"; Admin → customer as now. Asked: Incharge check before photos or in parallel, Incharge
as backup sender, photos only for test prints. Suggested an ADR for the new role.
