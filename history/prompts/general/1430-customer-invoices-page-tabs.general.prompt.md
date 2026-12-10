---
id: 1430
title: Customer Invoices page with tabs
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoices", "portal", "pdf", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/api/price-summary/route.ts
 - src/lib/reports/estimate-pdf.ts
tests:
 - tsc, eslint, unit tests (browser test not run: user's rule)
---

## Prompt

invoice page pr do chips hon ge tabs ki trha jis trha customer me details pr baki other chips hen na , aese hiek hoga Invoices ka center me likha , ek hoga Estimated / Billing ? / pending Confirmation then is ka total hoga then yhn invoices show hon gi jese rela world me multiple invoices hoti hen show , thk he ? phr us ko open krna or dekhna download krna , blkl real world ki trha nao '

Follow-up: (pasted empty Invoices tab) double q ??

## Response

Portal Invoices page rebuilt like a billing page: tabs "Invoices" and "Awaiting invoice" (count badge), styled like the customer admin tabs. Awaiting invoice: a total card (amount + "shipping or discounts, if any" note) and a list (Order, Date, Articles · pcs, Amount, "Awaiting invoice" status pill, View / Download). View opens the PDF viewer; Download saves it. New PDF (estimate-pdf.ts, same look as the price list: logo title bar "PRICE SUMMARY", customer + order, sizes grouped by price with qty, price/piece and amount, rush, subtotal) from /api/price-summary?code=OR-… (customer: own only; Admin: any). Invoices tab: empty state until staff invoices exist (next step). The duplicate empty message was fixed: the total card shows only when the tab has rows.

## Outcome

- ✅ Impact: real-world invoices page for customers
- 🧪 Tests: tsc, eslint, unit tests
- 📁 Files: listed above; not committed
- 🔁 Next prompts: staff invoice maker (several orders → one numbered invoice)
- 🧠 Reflection: empty states should say one thing once

make it completely responsive for each device

Response: phones (<640px) show one card per order (code, date · articles · pcs, big amount, status pill, full-width View / Download); tablets and computers keep the table (min 560px, scrolls inside its box if needed); total card and empty states get smaller padding/text on phones. Tabs already scroll sideways; PDF viewer is full screen on phones.

Articles Amount Status Actions / OR-00001 09 Dec 2026 2 · 32 pcs — pcs col diff

Response: table has separate Articles and Pieces columns (right-aligned numbers).

art, pcs val center of

Response: Articles and Pieces headers and values centred.

So, should i add details for this word ? or is this enough ?? (screenshot) is me line right chli gyi he bht

Response: recommended one short grey line explaining "Awaiting invoice" (not added; asked). Total card: the shipping note now sits under the amount on the left.

Not billed yet. You will get an invoice for these orders soon. (chosen)

Response: added that line under "AWAITING INVOICE" on the total card.

"Not billed yet..." under the amount

Response: order on the total card: label, amount, "Not billed yet..." line, shipping note.

or agr yhn 1000+ inv ya billing ho jayen to kese ayen gi ye ?? or any search bar? / check my project, k kia hota he wesa hi krna he, or search? / (pasted plan) this is not bad

Response: like the project's other lists: server-side search (order number) and date chips (All / This month / Last 3 months / This year), 50 rows a page, next 50 load on scroll ("Showing 50 of N"). Total card and tab badge count every unbilled order whatever the search. New awaitingPage / awaitingTotal queries, awaitingRows server action (customer's own only); unused unbilledEstimates removed.

this month , last 3 , year , all

Response: date chips reordered: This month, Last 3 months, This year, All (All still selected by default).

by default this month

Response: "This month" chosen at the start (server first page uses range month); empty month says "No orders this month".

(pasted total card) is ki place and ui hm or better kr skty hen? / ok

Response: Awaiting invoice summary card redesigned: soft gold (like Subtotal), amount, "N orders · N pieces" (pieces summed in SQL over every unbilled order), one ⓘ note "Not billed yet. Your invoice will include any shipping or discounts."; computer (>=1100px): 300px card on the left (sticky), search + chips + list on the right; tablet/phone: card on top.

Not billed yet. Your invoice will include any shipping or discounts. not ui frendly

Response: note now "We will send your invoice soon. Shipping or discounts, if any, will be shown on it."

awaiting sounds weird , i did not hear this word anywhre

Response: renamed to "Pending": tab "Pending", card "PENDING INVOICE", status pill "Pending", empty state "No pending orders".

Pending sound too weird? / not billed yet = invoice made, not paid / so mjhe kia rkhna chahiye he? / ok

Response: naming agreed: tabs "Invoices" (statuses Unpaid / Overdue / Paid, later) and "Not invoiced yet"; card "NOT INVOICED YET", row pill "Not invoiced", empty "All your orders are invoiced".

Yet , make it capital y and I

Response: "Not Invoiced Yet" (tab, card, note text), row pill "Not Invoiced".

ye mbl friendly nhi he , mbl view me bhi kroye chips ?

Response: phones (<640px): search and a compact date dropdown (This month / Last 3 months / This year / All) on one line; tablets and computers keep the chips.

Search orders... order no dummy na aye

Response: search placeholder is now "Search orders..." (no sample order number).
