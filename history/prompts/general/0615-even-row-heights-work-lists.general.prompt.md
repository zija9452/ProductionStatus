---
id: 0615
title: Even row heights in work lists
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "lists", "inbox", "confirmations", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx (even prop: h-[42px] py-1)
 - src/components/work/WorkList.tsx ("2 of 3" only, 9.5px, tight lines)
 - src/components/work/ConfirmationList.tsx (not large; even; one-line question; tight status)
 - src/components/ui/Pill.tsx (HolderLines compact tight lines)
 - dev DB: DUMMY parts OR-1672-1..3, OR-1673-1..2
tests:
 - tsc clean; eslint: only the pre-existing ListControls error
---

## Prompt

adfmin k ib m e? / nhi admin k ib me jo req ati hen , un ki height puch rhi hun
order thk he , lekin confirmation or order ki brabr he? height
C:\Users\Administrator\Pictures\Capture.PNG , see the diff , and now tell me
or jo 1 f 3 likha ata he , esi entry bna kr dalna admin pas
in ki height kam zyada achi nhi lg rhi he , fix kr do na , isi trha confirmation m bhi ho rha he , or ye sb dept me krna he
ek hi line ki na ho , bs height same hon , bhla 2 lines ajyen , q k 2 line zruri hen un me
padding kam kro yr , bht zyada height ho gyi he
height utni hi rhe , jtni oehle thi single line k liye
20f 3 likha aye , agy dubara se order id na ye , niche wali line me , or us ka font chota kr do or

## Response snapshot

Confirmations list was `large` (py-5) → normal. Added DataTable `even`: every row the old one-line height (42px) with py-1; two-line cells use tight line height so they fit (order "2 of 3", confirmation status + who, question + Confirmed tag, article-wise holders). Used on all work lists (every department) and Confirmations. Second line under the order code now only "2 of 3" at 9.5px. Seeded DUMMY multi-part orders at Admin (OR-1672 3 parts, OR-1673 2 parts one on hold).
