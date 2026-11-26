# Fabric and paper use: how it is worked out today (2026-11-25)

**Where:** Admin → Overview → "Fabric and paper use" (Estimate / Consumed).
**Status:** built, but the **method still has to be confirmed with Printing / Cutting** (see "To confirm" at the end).

Code:
- `src/lib/domain/fabric-use.ts`: fabric (kg)
- `src/lib/domain/paper-layout.ts`: paper (metres) and the layout
- `src/lib/requests/fabric-use.ts`: loading, Estimate / Consumed
- tests: `tests/unit/fabric-use.test.ts`, `tests/unit/paper-layout.test.ts`

The panel sizes come from the customer's **Width & Height** tab (inches, per size, per panel).

---

## 1. Fabric (kg): area only

```
panel area = (W + margin W) × (H + margin H)      in²   (margin today 0.5 × 0.5, set in the filter panel)
piece      = all its panels added up
order      = piece × pieces, every size
m²         = in² × 0.00064516
kg         = m² × GSM ÷ 1000                      (GSM from the order's fabric, e.g. "Polyzone 160 GSM")
```

- The margin is the gap between panels: each panel gets +0.5" in width and in height.
- **No roll width, no layout, no edges.** It assumes the panels fill the fabric with nothing wasted.
- A shortfall counts only its part's panels (Front, Back, one Sleeve, Neck) for its pieces.
- **Estimate:** orders not through **Transfer** yet, and shortfalls waiting to go through Transfer again.
- **Consumed:** from Transfer (or Cutting, for a line cut straight from fabric). Shortfalls redone are added.

### Example (size S, 160 GSM)

| Panel | (W + 0.5) × (H + 0.5) | in² |
|---|---|---|
| Front | 22.67 × 32.06 | 726.79 |
| Back | 22.67 × 32.06 | 726.79 |
| Right Sleeve | 18 × 11.11 | 199.94 |
| Left Sleeve | 18 × 11.11 | 199.94 |
| Neck | 18.5 × 2.75 | 50.88 |
| Twill Tape | 12.5 × 2 | 25.00 |
| **Piece** | | **1929.34** |

1929.34 × 0.00064516 = 1.2448 m² → × 160 ÷ 1000 = **0.199 kg a piece**. 10 pieces = **1.99 kg**.

---

## 2. Printing paper (metres): a real layout on the roll

```
panel    = W × H                                  (no margin)
layout   = every panel on the roll: upright or turned 90°,
           0.5" between two panels, 0.5" from every edge of the roll
           (the EuropeanSports DTF method: MaxRects, bottom-left; tried in 6 orders, the shortest kept)
metres   = roll length (in) ÷ 39.37
rolls    = the widths in Administration → Printing paper sizes ("64X400" → 64"): today 60" (SEEING) and 64" (AMIR)
```

- **Estimate:** orders not through **Printing** yet, on each roll (60" and 64"). An order already printed shows "Printed".
- **Consumed:** from Printing. **Used** is what Printing wrote:
  - test prints are not counted;
  - sq ft becomes metres: `sq ft × 144 ÷ roll width ÷ 39.37`;
  - shortfalls printed again are added.
- **Estimate in Consumed:** the layout on the roll Printing used. **Difference** = used − estimate (red more, green less).
- **One paper total** for all fabrics (the bar above the fabric cards).

### Example (size S)

One piece on a 60" roll:

```
|0.5| Front (turned) 31.56 |0.5| Back 22.17 |0.5| Neck 2.25 |0.5| Tape 1.5 |0.5|  = 59.98" ≤ 60"
      under them: Right Sleeve, Left Sleeve (turned)
length = 0.5 + 22.17 + 0.5 + 17.5 + 0.5 = 41.17"  → 1.05 m
```

10 pieces: **345.81" = 8.78 m** (60" and 64" alike for this size).

Consumed: Printing wrote 9 m → difference **+0.22 m**. 250 sq ft on a 64" roll = 250 × 144 ÷ 64 ÷ 39.37 = **14.29 m**.

---

## 3. Why fabric and paper do not agree today

The printed paper is pressed onto the fabric at **Transfer**, so the two should match. Today they are worked out differently:

| | Fabric | Paper |
|---|---|---|
| Gap between panels | +0.5" per panel (margin) | 0.5" |
| Edges of the roll | none | 0.5" each side |
| Roll width | not used | 60" / 64" |
| Space left over between panels | **not counted** (area only) | **counted** (real layout) |
| Result for 10 S | 19,293 in² of panels (≈ 8.17 m on a 60" roll) | 8.78 m |

So the fabric figure is a **minimum** (perfect fit). The paper figure includes the space a real layout leaves over.

---

## 4. To confirm (owner, with Printing / Cutting)

1. **Is the fabric used the same layout as the paper?** (Owner 2026-11-25: the print is pressed onto the fabric as it is at Transfer, and Cutting only cuts the panels apart, so it very likely is.) If the paper is pressed onto the fabric one to one, the fabric used is the length of that layout × the fabric roll width. The fabric would then come from the paper layout, not from the area.
2. **The fabric roll width:** is it the same as the paper roll (60" / 64"), or different per fabric? Is the fabric wider than the paper, with a strip left over?
3. **Fabric kg from a length:** if fabric is worked out by length, `kg = length (m) × roll width (m) × GSM ÷ 1000`. Is this how the fabric is weighed or bought?
4. **Gap and edges:** is the real gap between panels 0.5"? Does the printer leave a margin at the roll's edges, and how much?
5. **Turning panels (ask Printing):** the panels' direction is set on the **paper layout** at Printing; Transfer presses
   it onto the fabric as it is, and Cutting only cuts the panels apart (owner 2026-11-25). So Printing decides: may every
   panel be turned 90°, or must Front / Back / Sleeves keep the fabric's stretch direction (knits stretch across the
   width; Lycra / Spandex stretch both ways)? If they keep it, the layout must not turn them, which takes more paper and
   fabric.
6. **Margin on paper:** is the printed panel the cut size, or bigger (bleed)? Today the paper uses W × H with no margin, and the fabric uses W + 0.5 × H + 0.5.
7. **Twill Tape / Neck:** are they printed on the same roll, or cut from plain fabric?
8. **One order per roll, or several together?** Today each order is laid out on its own; several orders on one roll would use less paper.
9. **Paper GSM:**
   - must it match the fabric?
   - who chooses it?
   - is there a set paper per fabric?
   - should the paper be split by GSM?

   (Also in PROGRESS pending, item 9.)

Once these are confirmed, the fabric can be worked out from the same layout as the paper, so the two agree.

---

## 5. Ready Garment Weight (added 2026-11-25, use decided later)

**What exists now:**
- A tab **"Ready Garment Weight"** after Width & Height, in Administration (global catalog) and in a customer's tabs.
- Each style has a box per size: the weight of **one ready piece in kg** (up to 3 decimals, e.g. 0.195).
- Table `garment_weight` (style, size, kg); migrations 0107–0109.
- Code: `src/components/admin/GarmentWeightsAdmin.tsx`, `listGarmentWeights` in `src/lib/admin/queries.ts`, `saveGarmentWeights` in `src/app/(staff)/app/administration/actions.ts`.
- **It only stores the weights.** Nothing uses them yet.

**Planned use:** shipment planning.
```
order weight = Σ (pieces of a size × that size's kg)        e.g. 10 S × 0.195 + 5 M × 0.210 = 3.0 kg
```

**To decide (owner):**
1. Where the order / shipment weight shows: the Shipment page, the order's side panel, Overview, or the job sheet.
2. Packing: is the weight of the polybag / carton added, as a fixed kg per piece or per carton?
3. Cartons: should it plan how many cartons and the weight per carton (pieces per carton, a carton's own weight)?
4. Courier: should it go to the courier (TCS / DHL) for a rate or volumetric weight? This links with the courier tracking API pending item.
5. A missing weight (size not filled): show "not weighed" like "not measured" in Fabric use, or leave it out?
6. Customer portal: should the customer see the weight of their order?
