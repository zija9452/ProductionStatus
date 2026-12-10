---
id: 1433
title: Kit pairing in Admin orders
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kit", "orders", "pricing", "admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0123_order_kit_pair.sql
 - src/lib/domain/kit.ts
 - src/lib/domain/estimate.ts
 - src/lib/requests/estimate.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/kit-actions.ts
 - src/components/work/KitPairing.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/kit.test.ts
tests:
 - tsc, eslint, unit tests (859); no browser test (user's rule)
---

## Prompt

before moving forward to this step, i have to tell one thing, that now customer can see single piece price, but we have to initialize the kit price also... customer could order just separately and in admin panel these orders show separately, but before moving forward to designer or in productions the admin will pair the order if it is Kit orders... so whats the plan for this?
Follow-ups: Kit Pairing only for Basketball (reversible or any basketball), American Football, Soccer; no other conditions (customer may place separate orders); put pair in All Orders and Inbox, click → "Pair with" list of same category, not the same product; UI to theme; not dispatched (up to admin-packed, the pending list); all ok; "Can be a kit" checkbox not wanted (fixed list); customer prices don't change, only the invoice.

## Response

request.kit_with (self link, both sides) + kit_decided (migration 0123, applied). Fixed kit categories (domain isKitCategory). Admin-only actions pairKit / unpairKit / markNotKit and kitState (same customer, same category, different product, not done/cancelled, not already paired, not invoiced). Admin's first Forward of a kit-category article is blocked until paired or "Not a kit". All Orders / Inbox get a "Kit" column (after Amount): "Pair" button, "KIT · OR-…" chip, or "Not a kit"; click opens the Kit pairing dialog (theme Dialog, radio cards). Customer prices never change; kitPricedEstimates (kit share split by single prices, per size, leftovers single) is ready for the invoice step. Offline rings added; unit tests for kit rules.

## Outcome

- ✅ Impact: Admin pairs kits before production
- 🧪 Tests: 859 unit tests pass
- 📁 Files: listed above; not committed
- 🔁 Next prompts: Billing page + customer Billing tab (invoices use kitPricedEstimates)
- 🧠 Reflection: confirm pricing visibility early (customer prices stay fixed)

ok, it does not mean every order as kit or non kit, if its not a kit we left them as it is... Kit always initial show single... in side panel top (real world ui) kit option then another side bar opens; if not paired it's single; no button needed but working needed. / remove unnecessary code

Response: no forced decision: "Not a kit", the forward block and kit_decided removed (migration 0124 drops the column, applied). List "Kit" column is plain text: "Single" or "KIT · OR-…". Side panel top (Admin, kit-category order parts): a Kit bar (loads its own state) with "Pair as kit ›" / "Change ›" opening a second side panel (drawer) with the Pair with list, Pair as kit / Unpair. Unused code removed: invoice kit pricing (kitPricedEstimates, findKitPrice, kitShares, estimate kit input) and its tests; to come back with the invoice step.

ye time le rha he side bar open hone k bd a rha he pair ka , q ?>> details to usi wkat a rhi he , ye bhi usi wakt a jaye na , alg se check q ho rha he open hone se pehle check ho jaye

Response: the Kit bar made its own server call after the panel opened. Now Admin's staffRequestDetail returns `kit` (kitStateOf, moved to src/lib/requests/kit.ts) in the same request as the details; KitBar shows it at once and reads again only after Pair/Unpair.

and what if 10000+ orders hon, un me se pair krna ho to? / 1. ok, 2. ok, 3. ok, 4. no 50 tk pohnch kr loader, then more 50 load ho jayen, jese yhi pagination he na loading ki / and why this side panel takes too much time for open

Response: "Pair with" list now filtered in the database (kitOptionsOf: same customer, not done/cancelled, not paired, same category id, other product; search order no./product), newest first, 50 at a time with the yellow loader and the next 50 on scroll (kitOptions action, useEndReached in the drawer), search box when more than 10. Side panel: one database trip is ~115 ms and Admin's detail made ~18 in a row; independent reads now run together (Promise.all), and the kit check needs fewer trips (partPieces by code, groupId included).

Kit Single remove this text, remove grey bg

Response: side panel kit bar: no "Kit"/"Single" text, no grey box; just "Pair as kit ›" on the right (KIT · OR-… chip + "Change ›" when paired).

remoe padding half

Response: kit link row: half the side panel space above (28 -> 14px) and below (32 -> 16px) via negative margins.

ana chahiye he search 1 pr bhi

Response: the Pair with search box now always shows.

(pasted This article / Pair with) in dono ki ui ek jesi rkho, mtlb text ux k liye ek hi jga dekhen order or ek jga name style k liye

Response: one ArticleCard for "This article", "Kit with" and each Pair with option: name · style + fabric · pcs on the left, order no. on the right; KitState now sends me/pairedWith as full options.

grey nhi theme color

Response: "This article" card uses the theme gold (border-brand, soft gold bg) instead of grey.

"Not paired = a single piece. The kit price is used on the invoice; ..." remove

Response: note removed from the Kit pairing panel.

Pair with neeche se gap kam

Response: headings (This article, Kit with, Pair with) sit closer to what is under them: 12px -> 6px.

KIT · OR-00002-2 Change › invoice ya dispatch k bd ye lock ho jaye ga phr change na ho ske

Response: KitState.locked (dispatched/cancelled or invoiced, either piece); side panel shows "KIT · OR-…  🔒 Locked" without Change; a locked single shows nothing; server already refused changes (KIT_MSG.dispatched / invoiced).
