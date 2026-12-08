# Feature Specification: Customer catalog (own category, product, style, panels, sizes, fabric, width & height)

**Feature Branch**: `017-customer-catalog` (work on `main` until the owner says to branch)
**Created**: 2026-11-24
**Status**: Draft
**Input**: Owner, 2026-11-24 (in order):
- "customer wise hi krna he, global prn hi rkhna he… customer ka hm khud hi separate hoga category, product, style, jis me hm or extend kren ge… parts… sizes… hr panel/part ka size wise width and height… fabric gsm"
- "jis ka nhi he, wo mockup nhi de skta bs… global wala yhi need hogi, hide nhi krna ui se admin ki"
- "global me bhi same ui rkhna he, or wo sirf admin k add order me show hoga, direct kisi customer ko nhi"
- "catalog me category, product, style, panels, sizes, size specs, mockup pattern, and physical ka pattern… fabric ka alg tab… width and height ka alg tab… tamam sizes k panels ajayen ge whn, sirf width and height dega admin… yhi catalog usi customer ko show hoga, ksii or ko nhi"
- "width height meter me hogi… mere current category me ye sb effect to nhi kre ga… isi logic k compatible bhi krna he"
- "best practice pr bnana he"

## Context (today)

- Admin → Catalog has Categories, Products, Styles and Fabrics. These are one company-wide (global) catalog.
- A style has patterns (panels), mockup patterns, size specs and real piece photos.
- A customer page has a Size specs tab. A chart uploaded there replaces the company chart of one style for that customer only.
- Every customer sees the whole global catalog in the mockup wizard and order form.
- Orders keep the product id plus the product, style and fabric names as text. Filing, production, shortfalls, packing and shipment read only those. No later step reads the catalog tables.

## Decisions

1. **One set of tables, with an owner.** Category, product and fabric each get a nullable `customer_id`.
   - Empty means global. A value means it belongs to that customer.
   - A style belongs to its product's owner.
   - Every order, filing, production and shipment path keeps working unchanged, because they already use product ids and names.
2. **Global stays as it is** in Admin → Catalog. It gets the same additions as customer catalogs: sizes on a style, GSM on a fabric, and a Width & Height section.
3. **Customer page tabs** become Details · Catalog · Fabrics · Width & Height · Price list · Terms. Catalog replaces Size specs.
   - **Catalog**: the Styles list of that customer. A style form picks or creates the category, then picks or creates the product, then has the style, panels, sizes, size specs, mockup patterns and real piece photos.
   - **Fabrics**: that customer's fabrics. Name and GSM are both required.
   - **Width & Height**: every style of that customer, one grid each. A row per panel and a column per size, made automatically from the style's panels and sizes. Admin types the width and height in inches (owner 2026-11-24; meters at first). Empty cells are allowed.
4. **Who sees what**
   - In the customer portal (mockup wizard, order form, sizing specs), a customer sees only their own active catalog and fabrics, never the global ones. A customer without their own styles cannot start a mockup request: the wizard says so.
   - Admin's "+ Add Order" shows the chosen customer's own products and fabrics, then the global ones.
   - Another customer's catalog is never shown or accepted.
5. **Names**
   - Category names are unique per owner.
   - Product names are unique per category.
   - Fabric names are unique per owner.
6. **Old data is not changed.** Existing global rows, existing orders and the old per-customer size chart overrides stay. The overrides still apply to global styles in Admin's Add Order.

## Requirements

- **FR-001** `category`, `article` and `fabric` have a nullable `customer_id` that cascades when the customer is deleted. `fabric` has a nullable `gsm` integer. `style` has `sizes text[]`.
- **FR-002** A new table `panel_size` has `style_id`, `panel`, `size`, `width_in` and `height_in` (numeric, inches, both nullable). `(style_id, panel, size)` is unique, and rows are deleted with their style.
- **FR-003** Admin lists and forms work in a scope: global, or one customer. A save checks that the category, product and style all belong to the same scope.
- **FR-004** A fabric can only be saved with a GSM from 1 to 2000.
- **FR-005** Width and height are in inches (owner 2026-11-24, changed from meters), with up to 4 decimals (measurements come like 22.1727). There is no small upper limit, because a flag can be big; the column holds up to 99999.9999 in. Saving a style deletes the width and height rows of panels or sizes it no longer has.
- **FR-006** `customerCatalog(customerId)` returns only the customer's own products. The variant with `{ withGlobal: true }`, used only by Admin's Add Order, also returns global products after them.
- **FR-007** An order's fabric is accepted if it is one of the customer's own active fabrics. In Admin's Add Order, an active global fabric is also accepted.

## Acceptance

- [ ] Admin → Catalog lists only global rows. Creating, editing and deleting work as before.
- [ ] A customer page → Catalog: create a category, a product and a style with panels and sizes. It appears only in that customer's portal.
- [ ] Another customer's portal does not show it. A customer with no styles sees "no catalog yet" in the mockup wizard.
- [ ] Fabrics: saving without a GSM is refused.
- [ ] Width & Height shows panels × sizes. Saved values come back after a reload. Removing a size removes its cells.
- [ ] Admin's Add Order for that customer lists their products and fabrics plus the global ones.
- [ ] Existing orders, reports and shipments are unchanged. The full test suite, `tsc` and `eslint` pass.

## Fabric use (owner 2026-11-24)

On Admin's Overview, a **Fabric use** search. Paper is on hold.

**Filters** sit on the left: Estimate or Consumed, the fabric (required), customer, from and to dates, and the cutting margin added to each panel's width and height. The margin is typed there, inches, default 0.5 / 0.5, and the last one used is remembered on the device. Orders can be ticked, and the selected ones are added up; with none ticked, all shown orders are.

**Formula**
- panel in² = (W + margin W) × (H + margin H)
- piece = Σ panels
- order = Σ piece × qty per size
- m² = in² × 0.00064516
- kg = m² × GSM ÷ 1000

The widths and heights come from the style's Width & Height tab. Sizes match however they are written (S = Small, XL = X-Large, 2XL = XXL). Missing widths or heights are listed, never guessed. The GSM is the one the order keeps ("Polyzone 160 GSM"); for older orders, the fabric's GSM.

**Estimate** covers orders not yet through Transfer.

**Consumed** covers order parts through Transfer, or through Cutting for a line straight to Cutting, plus the shortfalls found at Transfer or later that went through Transfer or Cutting again. A shortfall counts only its part's panels (one sleeve for "Sleeve"), for its pieces. A shortfall redone only in Stitching or Finishing adds nothing. Dispatch does not matter.

## Change 2026-12-08: one global catalog, switched on per customer (owner)

**Input** (owner, 2026-12-08): "admin hi add kre catalog jo k globally he … category, product, style, patterns, Sizes, Mockup Patterns, Real piece photo … is me size spec na ho, customer catalog me ye sb details a jayen, or wo bhi disable … size specs ka option sb se last me … jb admin add kre koi product style to by default customers pas disable rhe"; "delete kr do ss sports ka, global ka hi rhen … fabrics bhi global rhen phr active disable k sath by default disable, or size spec k baghair nhi ho skta he active".

This replaces decisions 1, 3 and 4 above for new work.

1. **Only Admin → Catalog adds** categories, products, styles (patterns, sizes, mockup patterns, real piece photos) and fabrics. The global style form has **no Size specs**. Width & Height and Ready Garment Weight are kept per global style, on Admin's tabs.
2. **Customer page tabs**: Details · Catalog · Fabrics · Price list · Terms.
   - **Catalog** lists every global style. Its details are read-only there. Last come the customer's own **Size specs** (several files, one main), then **Active**.
   - **Fabrics** lists every global fabric with **Active**.
3. **Off by default.** A new global style or fabric is off for every customer until Admin switches it on for that customer (tables `customer_style`, `customer_fabric`; no row = off).
4. **A style cannot be on without a size spec.** Removing the customer's last spec switches it off.
5. **Specs are per customer.** A spec is a `customer_doc` with that customer's id and the style's id. One customer's spec never replaces another's or the global data.
6. **Who sees what.** The portal (mockup wizard, order form, sizing specs, price list) shows only the active global styles and fabrics switched on for that customer, with that customer's own specs. Admin's "+ Add Order" offers every active global style and fabric.
7. **Old data.** The ss sports test catalog (its own category, products, style, fabrics and their files) is deleted. Old global size specs stay in the database, because old requests point at them, but they are no longer shown or picked.

### Acceptance (2026-12-08)
- [ ] The global style form has no Size specs field.
- [ ] A new global style shows as Off in every customer's Catalog tab.
- [ ] Active cannot be ticked or saved without a size spec.
- [ ] Two customers' specs for the same style stay separate.
- [ ] The portal shows only the styles and fabrics that are on, with the customer's own specs.
- [ ] `tsc`, `eslint` and the unit tests pass.
