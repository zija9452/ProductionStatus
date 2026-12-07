# Store & Purchase (like AmalERP tabs): plan

Status (2026-12-05): **plan only, nothing built.** Owner's flow:
requirement → requisition → admin approval → PO → material arrives → invoice → store stock-in (GRN) →
issue to department → stock per department and in store → gate pass (inward/outward, e.g. repair or another unit).

Open questions (section 9) need answers before building. The formal next step is `/sp.specify` with this file.

## 0. Match AmalERP's words (the company uses it today)

Goal: when staff move from AmalERP to this app, the steps and names feel the same. Same words and step order;
our own look (no copy of their screens, logo or name).

From amalerp.com (features, inventory, supply-chain, manufacturing pages, read 2026-12-05):

| AmalERP says | Our app (use the same name) |
|---|---|
| Requisition | Requisition |
| Purchase Order (PO) | Purchase Order (PO) |
| GRN | GRN |
| Purchase Invoice | Purchase Invoice (was "Supplier Invoice" below) |
| Purchase Return | Purchase Return (rejected / sent-back goods) |
| Payment | not in this plan (accounts) |
| Transfers between locations | Stock Transfer |
| Material issue (to production) | Material Issue (was "Issue" below) |
| Stock audit (physical count, shortage/excess) | Stock Audit |
| Weighted-average costing | if Q6 = yes |
| Multi-unit items (auto conversion) | if needed (e.g. roll ↔ meter) |

Not described on their site: **approvals, gate pass, department stock**. Check these in the company's own
AmalERP account (menu names, screens, fields), with screenshots, before `/sp.specify`.
No AmalERP help docs found; a YouTube channel exists: https://www.youtube.com/@AmalERP (not watched yet).

---

## 1. The flow in one picture

```
Department need
   │
   ▼
REQUISITION (REQ-…)  ── department makes it: items, qty, needed by, reason
   │
   ▼
ADMIN APPROVAL       ── approve / reject / change qty (with a note)
   │
   ▼
PURCHASE ORDER (PO-…) ── supplier, rate, tax, delivery date; one PO can cover many requisitions
   │
   ▼
MATERIAL ARRIVES     ── at the gate (inward gate pass, optional)
   │
   ▼
GRN (GRN-…) = STOCK-IN ── store counts: received / accepted / rejected; partial delivery allowed
   │                         stock goes UP in Store
   ▼
SUPPLIER INVOICE     ── entered against the PO + GRN; app checks qty and rate match (3-way match)
   │
   ▼
ISSUE TO DEPARTMENT (ISS-…) ── store gives items to Printing, Cutting, …
   │                              Store stock DOWN, department stock UP
   ▼
DEPARTMENT USE       ── department marks what it used (consumed) → department stock DOWN

GATE PASS (GP-…), any time:
  OUTWARD returnable     → machine/part to repair, item to another unit; must come back (expected date)
  OUTWARD non-returnable → scrap, sold, sent for good
  INWARD                 → the returnable item comes back, closes the outward pass
```

Note: the owner listed "invoice" before "stock-in / GRN". In practice the GRN *is* the stock-in, and the
supplier's invoice can arrive before or after it. The app allows both orders.

## 2. Tabs (menu pages)

| Tab | Who uses it | What it shows / does |
|---|---|---|
| Requisitions | Department heads, Admin | New requisition; my requisitions and their status |
| Approvals | Admin | Waiting requisitions: approve / reject / change qty |
| Purchase Orders | Purchase (or Admin) | Make PO from approved lines; PDF to send to supplier; open / partly received / closed |
| GRN / Stock-in | Store keeper | Receive against a PO: counted qty, accepted, rejected |
| Supplier Invoices | Accounts (or Admin) | Enter invoice, match with PO + GRN, flag differences |
| Issue | Store keeper | Give items to a department (against a department's request, or direct) |
| Stock | Store, Admin, department heads | Per item: in Store, in each department, total; low-stock list |
| Gate Pass | Store / Security | Outward (returnable or not), Inward; list of items still out and overdue |
| Masters | Admin | Items, units, suppliers, locations (store, departments, other units, repair shops) |
| Reports | Admin | Stock ledger per item, purchases per supplier, pending POs, consumption per department |

## 3. Data (new tables, draft)

Masters:
- `supplier`: name, phone, address, NTN/STRN, active.
- `item`: code, name, category, unit (kg, meter, roll, piece, sheet…), min level, active.
  Link to the existing `fabric` / `paper_size` + `paper_gsm` catalogs (decide in Q7).
- `location`: Store, each department (from the existing `employee_department` list), other units, repair shops.

Documents (each with a header table + lines table + history):
- `requisition`, `requisition_line`
- `purchase_order`, `po_line` (links to requisition lines)
- `grn`, `grn_line` (links to po lines)
- `supplier_invoice`, `supplier_invoice_line`
- `issue`, `issue_line`
- `gate_pass`, `gate_pass_line` (type, returnable, expected return date, returned qty)

Stock:
- `stock_move`: **one row for every movement**: item, qty, from location, to location, date, by whom,
  and which document caused it (GRN, issue, use, gate pass, adjustment).
- Stock in a place = sum of moves into it minus sum of moves out of it. Nothing is typed in by hand,
  so the numbers can always be traced back ("why is it 40?" → list of moves).
- Opening stock is entered once as moves from "Opening".

## 4. Rules

- Numbers like the rest of the app: REQ-1001, PO-1001, GRN-1001, ISS-1001, GP-1001.
- Approval: only Admin approves (unless Q1 says amount limits / more levels).
- A PO line can be received in parts; PO closes when everything is received or the rest is cancelled.
- Rejected goods at GRN do not enter stock; they leave by an outward gate pass (return to supplier).
- Stock can never go below zero in a place (issue or use more than is there → blocked).
- Every change is in the document's history (who, when, what) like orders today.
- Corrections are made with a new document (adjustment / return), never by editing past moves.
- Rings (Firebase signal) only to the accounts that see the change, as with orders today.

## 5. Phases (build order)

1. Masters (items, units, suppliers, locations) + opening stock + Stock tab.
2. Requisition + Approval.
3. Purchase Order (+ PDF) + GRN / stock-in.
4. Supplier invoice + match check.
5. Issue to department + department use.
6. Gate passes (outward returnable / non-returnable, inward).
7. Reports + links with production (e.g. a print run uses paper automatically, Q8).

Each phase can go live on its own.

## 6. Not in this plan

- Accounts: supplier payments, ledgers, tax returns (could be a later plan, or stay in a separate tool).
- Barcodes / QR stickers (later).
- Customer portal (customers never see this).

## 7. Risks

- Wrong opening stock → every number after it is wrong. Count the store once before going live.
- If departments don't mark their use, department stock only grows. Decide in Q4 how strict this is.
- Many new screens and a lot of typing for staff. Keep forms short, prefill from the previous step.

## 8. Checks when built (acceptance)

- [ ] Requisition → approval → PO → GRN → issue → use: stock in Store and department match the moves at every step.
- [ ] Partial delivery: PO of 100, GRN 60 + 40 → PO closed, stock 100.
- [ ] Rejected 5 at GRN → stock +95, return gate pass for 5.
- [ ] Issue more than in store → blocked with a clear message.
- [ ] Returnable gate pass not back by its date → shows in "overdue".
- [ ] Invoice qty or rate differs from PO/GRN → flagged, not blocked.
- [ ] Each role sees only its tabs; works at phone width.

## 9. Open questions for the owner

1. Approval: only Admin, or levels (e.g. above Rs X needs owner)?
2. Who makes POs: Admin, or a purchase person?
3. Does a department need a requisition to *get items from the store*, or only for buying?
4. Department use: mark every use, or only a monthly count ("how much is left")?
5. Units: one store, or more (other units / godowns) with their own stock?
6. Prices: track rate per item (stock value, average cost) or only quantities?
7. Items list: is there an Excel of items and suppliers to import? Should fabric and paper be the same items?
8. Should production use stock automatically (e.g. paper per print run), or only by hand?
9. Gate pass: who signs it (store, security, admin)? Is a printed slip needed?
10. Which reports does the owner look at most?
