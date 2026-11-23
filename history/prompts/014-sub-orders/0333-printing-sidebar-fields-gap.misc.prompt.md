---
id: 0333
title: Printing sidebar fields gap
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","panel","fields","gap-analysis"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read src/components/work/WorkList.tsx)
tests:
 - none
---

## Prompt

printing sidebar me ye cheezein hona lazmi he , Order # JS09952 / Machines Mimaki 2-Head / Customers J and S Sports / Order Name Soccer (Black To Red) Addon / Priority Normal / Deadline 11/18/2026 / Quantity 1 / Fabrics Football Mesh / Categories Soccer / Products Shorts / Style & Cut No-Pocket Shorts / Designers Hunain , mjhe bao abhi kia kia missing hen ?

## Response snapshot

Gap list vs the staff panel (WorkList detail): present Order #, Customer, Order name, Quantity, Designer, Style,
product (shown as "Categories"); partly Priority/Deadline (one "Deadline" = Rush/Normal, no date since 2026-11-10);
missing Machines (no concept in the app), Fabrics (only in the order items below), sport Categories (removed
2026-10-27). Asked about machines list/who picks, deadline date, sport category; offered to rename/trim fields.
