# J&S Sportswear: Production Status Portal

**Session history and build spec** · 19 October 2026

**Goal: build the app exactly like the prototype** (same screens, flows, labels and look) on the stack in §12. When this spec and the prototype disagree on a visual detail, the prototype wins.

This file records everything decided in the design session of 19 Oct 2026. Use it as the source of truth when building the app. The clickable prototype that matches this spec is in `prototype/prototype.html`. Open it in a browser and switch between **Customer** and **Internal** at the top. In the Internal view, the **"Signed in as (demo)"** dropdown switches roles.

> **Roman Urdu khulasa:** Customer apna account bana kar Mockup ya Order request bhejta hai. Mockup: Admin → Mockup Incharge → Mockup Designer → Mockup Incharge → Admin → Customer approve. Order: Admin → Filing Incharge → Filing Designer (print file) → Filing Incharge → seedha Production (Printing → Transfer → Cutting → Stitching → Finishing → Packing → Dispatched). Production me ghalti ho to "Shortfall" banta hai (kis department/bande ki ghalti, kaun sa size, part aur naam/number), wo redo hota hai aur order me merge ho jata hai.

---

## 0. Files in this folder

| File | What it is |
|---|---|
| `SESSION_HISTORY_AND_SPEC.md` | This document |
| `prototype/prototype.html` + `prototype/logo.png` | Clickable prototype of the whole flow (open locally in a browser). Excel download needs the claude.ai viewer; locally the button only shows a message. |
| `Standard_Order_Template.xlsx` | Customer order sheet template (structure in §6.4) |
| `jns.png` | J&S Sportswear logo (theme source) |
| `PRODUCTION_STATUS_PLAN.docx` | Earlier tech plan (stack listed in §12) |

Live prototype (private to the owner): https://claude.ai/artifact/6NmNGsn9S7egswRTnvn7CP

---

## Next session (20 Oct 2026): start here

**Kal shuru karne ka pehla qadam** (build order from §12):
1. Next.js 16 project setup (App Router + TypeScript + Tailwind), with the J&S theme tokens from the prototype.
2. Drizzle + Neon: database schema from §9.
3. Better Auth: Google + email/password for customers, staff roles and departments (Mockup / Filing / production stages).
4. Then the customer mockup wizard.

**Coding se pehle in sawalon ke jawab tay karne hain** (details in §11), taa ke baad mein code dobara na badalna pare:
- [ ] Kaun si categories seedha Cutting mein jati hain? (prototype: Shorts, Socks, Jacket)
- [ ] Admin ka "Release to production" wala raasta rehna chahiye, ya sirf Filing Incharge production mein bhejega?
- [ ] Production mein poora order wapas bhejne ka option chahiye, ya sirf shortfall kaafi hai?
- [ ] Order sheet: ek sheet poore mockup ke liye (har row = har category ka ek piece), ya har category ki alag sheet?
- [ ] Lists mein priority (Normal / Urgent) aur deadline ke hisaab se grouping chahiye?
- [ ] Har department ke asal users kaun hain?

---

## 1. Brand and UI rules

- **Theme from the logo:** orange → yellow gradient (`#F39A0E` → `#FFC72C`) with near-black `#231F20`. Primary buttons use the gradient with dark text. Dark mode is supported.
- **Fonts used in the prototype:** Barlow Condensed (headings, uppercase), IBM Plex Sans (body), IBM Plex Mono (codes and numbers).
- **Customer portal:** a light, friendly layout with a left tab list and wizard steps. It should never feel heavy.
- **Staff app:**
  - Dark left sidebar: logo, role, nav items with counts, and production stages as indented sub-items under "Production".
  - Lists are **tables** with no images, in the style of the old AppSheet screens (`ex1.PNG`, `ex2.PNG`). Order numbers are shown in green.
  - Clicking a row opens a **right-side detail panel** with ‹ › (prev/next), ⤢ (expand to full page) and ✕ (close). Esc also closes it.
  - Images appear **only inside the detail panel**.
  - Each list has filter chips (All / Mockups / Orders) and a search box (order #, customer, designer).
- **Detail panel order (top to bottom):**
  1. Latest note
  2. **Front files:** the designer's mockup or print files, large
  3. Field list (Order #, Type, Customer, Now with, Designer, Revision, Sent back, Shortfalls, Categories, Quantity, Notes)
  4. Items table
  5. Shortfalls
  6. Order sheet (download button + preview, **collapsed by default**)
  7. Customer files (**collapsed**)
  8. **"Your action"** box
  9. History (collapsed)
- **Status line on every row:** "● Now with **Filing Designer · Bilal**" with a colored dot (admin, design team, customer, production, done).
- Optional fields are labelled inline as `Notes (Optional)`, on the same line as the label.
- Every action that sends something back **requires a note**. Forward actions take an optional note.

---

## 2. Roles

| Role | Sees | Main actions |
|---|---|---|
| **Customer** | Own requests only | Create mockup/order requests, approve mockups or request changes, reply to admin questions, message admin |
| **Admin** | Everything | Forward requests, ask the customer, send approved mockups to the customer, release orders, reply to customer messages |
| **Mockup Incharge** | Mockup requests + mockup designers only | Assign mockup designer, approve → Admin, send back to designer or admin |
| **Mockup Designer** (demo: Ali, Sara) | Own mockup tasks | Upload mockup images/zip, submit Rev N, send back with a query |
| **Filing Incharge** | Orders + filing designers + design shortfalls only | Assign filing designer, set article routes, approve → production, reuse add-on files, handle design shortfalls |
| **Filing Designer** (demo: Usman, Bilal, Hina) | Own order tasks + own shortfall fixes | Upload print files/zip, submit Rev N, fix shortfall files |
| **Printing / Transfer / Cutting / Stitching / Finishing / Packing** | Their stage queue + their shortfalls + completed | Complete → next stage, report shortfall |

**Department isolation:** Mockup and Filing are separate departments. Mockup Incharge never sees orders or filing designers. Filing Incharge never sees mockups or mockup designers. Only Admin sees everything.

Production worker names in the prototype (Imran, Waqas, Nadeem, Faisal, Shahid, Tariq, Rashid, Kamal, Javed, Adeel, Naveed) are **demo data**. In the real app the admin manages users per department.

---

## 3. Authentication (Better Auth)

- Customers sign up with **Google** or **email + password**. Email/password signups need **email verification**.
- Use **account linking** so the same email via Google and via password becomes one user.
- **One account per customer** (club or company) for now. Team or organization accounts are a later phase (Better Auth organization plugin).
- Staff log in with role-based access. Every query is scoped: a customer gets only rows with their `customerId`, and staff routes are guarded by role and department.

---

## 4. Customer portal

Tabs: **Mockup request · Order request · Order status · Price list · Sizing specs · Invoices · Terms & conditions**. A notification bell sits top right.

Notifications go out by **email + in-portal bell** on every status change.

### 4.1 Mockup request wizard (3 steps)

1. **Details:** request title and Overall notes (Optional). *There are no global reference files; they were removed.*
2. **Designs & categories:**
   - **Designs** are numbered **Design 1, Design 2, …** (not A/B). Each design holds artwork plus logo, crest and sponsor files. Any file type is accepted, up to **100 MB** per file.
   - **"+ Category"** adds a category from the admin-managed list. Each category card has:
     - a **Design** field (dropdown with a small thumbnail of the chosen design)
     - Notes (Optional)
     - optional files for that category only
   - The same design can be used by many categories. Upload once, then pick "Design 1" on Jersey, Tank Top and Hoodie.
   - There is no Duplicate button. To add the same category twice, use "+ Category" again.
   - **Mockup requests do NOT ask for fabric, colors or sizing.**
3. **Review:** a summary, a lock warning, and a T&C checkbox, then Submit.

**Validation:** at least one category, and at least one design file **or** overall notes.

**After submit the request is locked.** The customer cannot edit it. Changes go through "Message admin" on the request page.

**Mockup approval:**
- When Admin sends the mockup, the customer sees all designer images (gallery) and can **Approve** or **Request changes** (comment required).
- Request changes → the request goes back to the **Admin** inbox, counted as a "customer change".
- Approved mockups become available for orders.

### 4.2 Order request wizard (4 steps)

1. **Order type:** two big cards.
   - **New order:** any mockup the customer has approved, including ones already used for add-ons.
   - **Add-on:** only designs from orders that were already **dispatched** ("Delivered in OR-2150").
2. **Choose mockups:** gallery cards showing the designer's images per category (Jersey / Shorts / Hoodie), code, title and categories. Multi-select is allowed. No design upload here.
3. **Fabric & order sheet** (per selected mockup):
   - **Fabric** per category (dropdown). **Colors are not asked.**
   - **Order sheet** (default mode):
     - **⬇ Download template** gives the customer `Standard_Order_Template.xlsx`.
     - **⬆ Upload Excel** parses the sheet in the browser and shows total pieces, size chips (S 2 · M 4 · L 3) and a collapsible row preview, with Replace and Remove.
   - **"Sizes only"** mode is for orders with no names/numbers: one quantity per size.
   - Needed by (Optional, date) and Notes (Optional).
4. **Review:** order type, fabric and pieces per mockup, size chips, sheet file name, T&C, then Submit.

**Rules:**
- Each sheet row is one player/piece. Every category of the selected mockup gets that many pieces: 12 rows on a Polo + Shorts mockup means 12 Polo + 12 Shorts. *(This rule is still to be confirmed, see §11.)*
- The order stores: `kind` (new/addon), `parent` mockup code(s), fabric per item, sizes per item, the parsed sheet rows, and needed-by.

### 4.3 Order status

Full internal stages are shown to the customer as a timeline with a progress bar:
`Received → Filing → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Dispatched`.
If Admin asks a question, the status shows **"Reply needed"** and a reply box with file attach.

---

## 5. Mockup workflow (internal)

```
Customer ─submit─▶ Admin ─▶ Mockup Incharge ─assign─▶ Mockup Designer
                     ▲              │  ▲                    │
                     │              │  └── submit Rev N ────┘
                     │   approve ◀──┘
                     └──▶ Customer (approve ▶ done | changes ▶ Admin)
```

| Holder | Actions |
|---|---|
| **Admin**, new or returned request | Note (Optional) · **Send to Mockup Incharge** · **Ask customer** (note required) |
| **Admin**, Rev N waiting | Send mockup to customer · ↩ Back to Incharge |
| **Mockup Incharge**, no file yet | Assign to designer (mockup designers only) · ↩ Back to Admin (query) |
| **Mockup Incharge**, Rev N submitted | Approve · send to Admin · ↩ Back to Designer |
| **Mockup Designer** | Upload **multiple images or a zip** (one image per category, front/back views) · Submit Rev N to Incharge · ↩ Back to Incharge with query |

**Every send-back:**
- requires a note
- increments `backs`
- is written to history as a red row

**Revisions:** each designer submit bumps `rev` (Rev 1, Rev 2…). History rows record the revision.

---

## 6. Order workflow (internal)

```
Customer ─▶ Admin ─▶ Filing Incharge ─assign─▶ Filing Designer ─Rev N─▶ Filing Incharge
                                                             │
                                  ✓ Approve · send to production (per-article route)
                                                             ▼
          Printing ─▶ Transfer ─▶ Cutting ─▶ Stitching ─▶ Finishing ─▶ Packing ─▶ Dispatched
                                    ▲
               plain articles go "Straight to Cutting"
```

### 6.1 Rules decided

- **First time at the Filing Incharge, a new order has NO production button.** It must go to a designer first ("pehle bana to lo").
- **Add-on, first time:** the Incharge sees a green box, *"Add-on · print files already made"*. It shows the previous dispatched order's print files, the routes, and **"✓ Reuse files · send to production"**. Below it ("or make new files") the Incharge can still assign a designer.
- **After a designer submits a print file:**
  - Route per article
  - **✓ Approve · send to production** (primary)
  - Send to Admin (optional, for a query)
  - ↩ Back to Designer
- **Design-stage queries:** Designer → Incharge → Admin → Customer, each step with a note. Admin's **Ask customer** sends the edited note to the customer with the order reference. The customer's reply returns to the Admin inbox.
- Admin also has **"Release to production"** with the same route box when an order is sent to Admin. *(Whether Admin stays in this path is still open, see §11.)*

### 6.2 Article routing

- Some articles are printed (sublimation) and some go **straight to cutting**. Each category has a **default route** set in admin settings.
  - Prototype defaults: Jersey, Tank Top, Hoodie, Polo, Tracksuit, Compression Shirt → Printing. Shorts, Socks, Jacket → Cutting. *(To confirm, see §11.)*
- The Incharge sees one line per article with two buttons: **[Printing] [Straight to Cutting]**, pre-filled from the defaults.
- **Mixed order:** the order goes to Printing. Plain articles appear in Cutting's **"Straight to cutting"** box so they can be cut early. Everything joins at Cutting.
- **All plain:** the order goes directly to Cutting.
- The order detail shows a **Route** column per item. History notes record it, e.g. "Shorts straight to Cutting".

### 6.3 Production stages

- Arriving at a stage **means work has started**. There is **no separate Start button** anywhere, including shortfalls.
- Each stage has two actions:
  - **Complete · send to {next stage}** (Packing: "Complete · mark dispatched")
  - **⚠ Report shortfall**
- The old "Report issue · send the whole order back" action was replaced by shortfalls. *(Whether a whole-order send-back is still needed is open, see §11.)*
- Once an order is in production, the detail panel shows **only the print files**, not the mockup.
- **Packing cannot dispatch** while the order has open shortfalls.
- Every stage change notifies the customer (email + bell).

### 6.4 Order sheet (Excel template)

**`Standard_Order_Template.xlsx`**

**Sheet "Orders":**
- Row 1: title "STANDARD ORDER SHEET"
- Row 2: headers:

`Size · Front Name · Front Number · Back Name · Back Number · Sleeve Number · Sleeve Name · Left Sleeve Name · Left Sleeve Number · Left Sleeve Logo · Right Sleeve Name · Right Sleeve Number · Right Sleeve Logo · Sleeve Logo · Front Logo · Back Logo · Sleeve · Neck Logo`

- One row per piece. There is no quantity column; identical rows are counted.
- Number columns are **Text** format, so "07" keeps its zero.
- `Sleeve` = sleeve **length** (Half/Full). It is **not** personalization. Blank means Half.
- Logo columns hold the exact group name from the Logo Library (.ai).
- Use either `Sleeve Logo` (both sleeves) **or** Left/Right Sleeve Logo, never both.
- Columns not used in an order can be deleted. Only `Size` is required.
- Column names follow the pattern `<Part> <Field>`:
  - Part: Front, Back, Neck, Left Sleeve, Right Sleeve, Sleeve
  - Field: Name, Number, Logo
- `Sr No` / `S.No` columns are ignored. Bare `Name` means front and bare `Number` means back, but only when there are no Front/Back columns.
- Not supported yet: Neck/Sleeve/Left/Right Name and Number. These parse but do not print.

**Sheet "Colors":** swatch names in the heading row (BODY, STRIPE, TEXT) with C/M/Y/K values below.

**Sheet "READ ME":** usage instructions in Roman Urdu.

**Parsing in the app:**
- Find the `Size` header row.
- Normalize header whitespace.
- Normalize sizes: Small → S, Medium → M, Large → L, X-Large → XL, XXL → 2XL, …

**Staff download:** Admin, Filing Incharge and Filing Designer get **"⬇ Download Excel"** on the order. The file follows the template format:
- **Orders** sheet: title + all 18 columns + extra customer columns
- **Order info** sheet: order, customer, type, parent mockup, needed-by, category/fabric/qty
- **Colors** sheet

All cells are strings, so "07" stays. The order sheet preview is collapsed by default.

---

## 7. Shortfall (rework) system

### 7.1 Reporting

**"⚠ Report shortfall"** on a production stage opens a 4-step form. Each step unlocks after the previous one, and a finished step shows a green ✓.

1. **Whose mistake?** Department chips (Designing, Printing, Transfer, Cutting, Stitching, Finishing). Then person chips for that department (Optional).
2. **Which piece?**
   - Article chips (if the order has more than one)
   - **Size** chips with counts from the order sheet (e.g. "M 4")
   - **Part** chips: Front · Back · Sleeve · Neck
3. **Select the pieces**, filtered by size and part from the order sheet:
   - **Front** shows Front Name · Number · Logo. **Back** shows Back Name · Number.
   - **Sleeve / Neck** have no own name/number, so the player's name · number is shown to identify the piece.
   - **Duplicates are shown once** ("×3") with a quantity input when selected.
   - **Multiple selection** is allowed.
   - If the article/order has **no personalization at all**, a quantity box is shown instead.
4. **Send to redo:** a department, defaulting to the mistake department when that stage is at or before the current one. Options are Designing plus the stages up to the current stage. Note (Optional).

Below the form, a red summary line reads e.g. "2 pieces · Jersey M Front · mistake: Printing (Imran) → redo at Printing". **Create shortfall** stays disabled until everything required is chosen.

### 7.2 Movement and merge

- A shortfall gets its own code (SF-001…) and moves stage by stage with **Complete → next**.
- **Designing shortfall:**
  1. Goes to the **Filing Incharge**, who assigns a filing designer (the order's designer is pre-selected).
  2. The Filing Designer clicks "File fixed · send to Incharge".
  3. The Incharge chooses **Approve · send to Printing** or **↩ Back to Designer**.
- **Auto-merge:**
  - When a shortfall arrives at the stage where the main order is, it merges.
  - When the main order arrives at the stage where a shortfall waits, it also merges.
  - Both histories record it, e.g. "Shortfall SF-003 merged · 1 pcs back in the order".
- The main order does **not** wait for shortfalls. It keeps moving, and only dispatch is blocked.

### 7.3 Where shortfalls show

- **Admin → Shortfalls tab:**
  - "Mistakes by department" and "By person" bars (pieces, all time)
  - Table with Open / Merged / All filters. Columns: SF #, Order, Customer, Category, Size, Part, Pieces, Qty, Found at, Mistake by, Now at, Status.
  - Side panel with full history.
- **Each production role:** "Shortfalls" tab (open shortfalls at that stage).
- **Filing Incharge:** "Shortfalls" tab (design shortfalls).
- **Filing Designer:** "Shortfall fixes" tab.
- **Order detail:**
  - "Shortfalls" field (count + departments)
  - Shortfalls table (piece, qty, mistake by, merged or where)
- **Orders list:** "Shortfalls" column.

---

## 8. Admin pages (sidebar)

- **Overview:** tiles (Inbox, Mockup team, Filing team, With customers, In production, Done), a pipeline bar per holder/stage, and recent activity.
- **Inbox:**
  - New requests
  - Items sent back to admin
  - Ready-for-review revisions
  - Customer replies
  - Customer messages
- **Mockups:** all mockups. **Orders:** all orders. **Shortfalls**.
- **With customers:** waiting for approval or a reply.
- **Production:** a board of all stages with **sub-items in the sidebar** (Printing, Transfer, Cutting, Stitching, Finishing, Packing), each with a count and its own list.
- *(There is no "Design team" page for admin. Instead, each row shows "Now with … · designer".)*

**Inbox row "reason" labels:** New request · Ready for review · Rev N · Sent back by X · Customer wants changes · Customer replied · Customer message.

---

## 9. Data model (Drizzle / Postgres, proposed)

```text
user / session / account / verification   -- Better Auth tables
user.role        : customer | admin | incharge | designer | printing | transfer | cutting | stitching | finishing | packing
user.department  : mockup | filing | null   -- for incharge/designer
customer         : id, userId, clubName, …

category         : id, name, isActive, sortOrder, defaultRoute (printing|cutting)
size_chart       : id, name, fileUrl                 -- admin-uploaded (customer "Sizing specs" tab)

request          : id, code (MR-xxxx | OR-xxxx), type (mockup|order), kind (new|addon|null),
                   customerId, title, notes, neededBy,
                   at (admin|incharge|designer|client|client_q|printing|transfer|cutting|stitching|finishing|packing|done),
                   designerId, rev, backs, customerChanges, started, locked=true,
                   parentCodes (mockup codes an order came from), tcVersion, submittedAt
design           : id, requestId, key (1,2,3…), label
request_item     : id, requestId, categoryId, categoryNameSnapshot, designKey, fabric, notes,
                   route (printing|cutting), sizes jsonb {S:10,M:20,…}
asset            : id, requestId, scope (design|item|mockup_rev|print_rev|reply),
                   designKey?, itemId?, rev?, storageKey/url, name, mime, size  -- Cloudinary; 100 MB limit
revision         : id, requestId, rev, kind (mockup|print), submittedBy, submittedAt
order_sheet      : id, requestId, mockupCode, fileName, headers jsonb
order_sheet_row  : id, sheetId, rowNo, data jsonb (Size, Front Name, …)
history          : id, requestId, at, fromLabel, toLabel, action, note, rev, actorId
message          : id, requestId, from (admin|client|system), text, attachments
notification     : id, userId, requestId, text, readAt, emailedAt

shortfall        : id, code (SF-xxx), orderId, itemCategory, size, part (Front|Back|Sleeve|Neck),
                   qty, foundAt (stage), mistakeDept, mistakeUserId?, at (incharge|designer|printing|…),
                   designerId?, fixed bool, merged bool, mergedAt, note
shortfall_piece  : id, shortfallId, label (e.g. "RAZA · 23 · White Logo"), qty, sheetRowIds[]
shortfall_history: id, shortfallId, at, from, to, action, note
```

**Request state machine (`at`):**

- **Mockup:**
  - `admin → incharge → designer → incharge → admin → client → done`
  - `client → admin` (changes)
  - `admin → client_q → admin` (question)
  - Any send-back goes the reverse way with a note and `backs++`.
- **Order:**
  - `admin → incharge → designer → incharge → printing|cutting → … → packing → done`
  - Add-on: `incharge → printing|cutting` (reuse files)
  - Optional `incharge → admin → printing|cutting` (release)

**Customer-facing stage** is derived from `at`. **Mockup:** Received / Mockup design / Awaiting your approval / Approved. **Order:** Received / Filing / Printing … Dispatched. `client_q` shows "Reply needed".

---

## 10. Decision log (chronological)

1. A customer portal with accounts via Better Auth (Google + email/password).
2. Multi-category requests with a shared design: the "Design Sets" concept. Upload once, pick per category.
3. Edge cases:
   - At least an image or notes is required.
   - Requests are **locked after submit**.
   - Mixed mockup + order needs = **separate requests**.
   - **One account per customer**.
4. Order paths:
   - From an approved mockup **or** a new order.
   - Mockup approval happens **in the portal**.
   - Filing questions go to Admin. Admin edits the note and sends it to the customer with the order ref.
   - **All file types, 100 MB**.
5. Sizing: the admin uploads size charts. If none fits, "Talk to admin". Notifications by **email + portal**. **Full internal stages** are visible to the customer.
6. Visual theme = J&S logo (orange/yellow + black).
7. Design naming changed from A/B to **Design 1, Design 2** (with thumbnail). The "Same as Jersey" idea was dropped.
8. The mockup request **does not ask fabric/colors** and **has no sizing step**. Global reference files were removed.
9. The Design field moved into the category card, before Notes. The Duplicate button was removed. "(Optional)" sits inline with labels.
10. Internal workflow redesigned:
    - Admin → Incharge → Designer, with back steps that carry a query
    - Revision numbers and full history
    - Separate role tabs
11. Roles extended to production: Printing, Transfer, Cutting, Stitching, Finishing, Packing. Built as a professional staff app with a sidebar.
12. Admin detail shows what the customer sent **first**, then the action at the bottom.
13. Inbox redesigned:
    - Data table plus a right-side detail panel (like the old AppSheet screens)
    - No images in lists
    - The "Design team" page was removed in favour of a "Now with" status line
    - Production stages are sidebar sub-items
14. Order request redesigned:
    - New order / Add-on
    - Pick an approved mockup (designer images)
    - Fabric only
    - Order sheet template download + Excel upload, or sizes only
15. Production order confirmed: **Admin/Incharge → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Dispatched**.
16. Shortfall system:
    - Mistake department/person, size, part, pieces from the sheet
    - Redo at a chosen department
    - Merges where the order is
    - Shortfalls tab
17. Order sheet is downloadable as Excel in the template format (Admin, Incharge, Designer). Preview is hidden by default.
18. Designers upload **multiple images or a zip**. The designer's files show **on the front** of the detail; customer files are collapsed.
19. The Filing Incharge can **send to production directly** with **per-article routing**: Printing, or straight to Cutting.
20. **A new order's first visit to the Incharge has no production option.** It must go to a designer. **Add-ons** can reuse the previous print files.
21. Once in production, only **print files** show (no mockup).
22. **No "Start" button.** Arriving at a stage means it started.
23. The shortfall form asks **mistake department/person first**, then size → part → pieces.
24. Shortfall pieces show **player names from the sheet** for every part. Quantity is used only when there is no personalization.
25. A **Designing** shortfall goes to the **Filing Incharge** first, then the designer, then back to the Incharge, then Printing.
26. **Mockup and Filing are separate departments**, each with its own Incharge and designers. Neither sees the other's work or people.

---

## 11. Open questions (still to confirm)

1. **Default routes:** which categories go straight to Cutting? The prototype uses Shorts, Socks and Jacket.
2. **Admin in the production path:** the Filing Incharge can now send to production directly. Should "Send to Admin → Release to production" stay as an optional path?
3. **Whole-order send-back in production:** is it needed besides shortfalls?
4. **Order sheet rule:** each row = one piece for every category of the chosen mockup. Or does each category need its own sheet?
5. **Priority / deadline grouping in lists** (Normal / Urgent, as in the old app): wanted?
6. **Real user lists** for each department. The demo names are placeholders.

---

## 12. Tech stack (from `PRODUCTION_STATUS_PLAN.docx`)

| Area | Choice |
|---|---|
| App | Next.js 16 (App Router) + TypeScript, single project |
| UI | Tailwind CSS |
| DB / ORM | Neon PostgreSQL · Drizzle ORM + drizzle-kit |
| Validation | zod (shared schemas) |
| Auth | Better Auth (Drizzle adapter, roles) + Google login (+ PIN for shared factory devices) |
| Offline | Dexie (IndexedDB) + Serwist service worker (PWA) |
| Files | Cloudinary (100 MB limit, images + zip + pdf/ai) |
| Excel | exceljs on the server (template export), SheetJS or exceljs in the browser for upload parsing |
| Reports | exceljs, @react-pdf/renderer, recharts |
| Tests | Vitest (domain logic: state machine, routing, shortfall merge, sheet parsing), Playwright (flows) |
| Hosting | Vercel |

### Suggested build order

1. Auth + roles + departments (Better Auth, Drizzle schema).
2. Customer mockup wizard + asset uploads (Cloudinary).
3. Mockup workflow: Admin ↔ Mockup Incharge ↔ Mockup Designer, history, revisions, customer approval.
4. Order wizard: New/Add-on, approved mockups, fabric, Excel template download/upload/parse.
5. Order workflow: Filing Incharge/Designer, routing, add-on reuse, Excel export.
6. Production stages and queues (sidebar sub-items, Complete → next).
7. Shortfalls: form, movement, merge, dispatch block, Admin Shortfalls tab and stats.
8. Notifications (email + bell), customer order-status timeline.
9. Offline/PWA for factory devices.

**Pure domain logic to put in `lib/domain`, with unit tests:**
- `nextStage`
- `canDispatch`
- `routeOf`
- `pieceGroups(sheetRows, size, part)`
- `tryMerge(shortfall, order)`
- size normalization
- sheet header parsing
