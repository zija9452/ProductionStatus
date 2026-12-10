"use client";

import { useState } from "react";
import { deletePriceRow, savePriceRow } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { DeleteButton, FormButtons } from "./CatalogForms";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Field, Input, Note, Select } from "@/components/ui/Field";
import { PriceLines } from "@/components/ui/PriceLines";
import { Chips } from "@/components/work/PrintRunForm";
import { PriceSheetButton } from "@/components/ui/PriceSheetButton";
import { PriceSheetHead, RushLine } from "@/components/ui/PriceSheetHead";
import { Lines } from "@/components/ui/PriceLines";
import type { CustomerFabricRow, CustomerStyleRow, PriceListRow } from "@/lib/admin/queries";
import { fabricLabel } from "@/lib/domain/products";
import { CURRENCIES, currencySign, fabricLines, MAX_EXTRA_SIZES, nextExtraSize, pieceLabel, priceInput, readPrice, type Currency, type PriceKind, type Rush, type SizePrice } from "@/lib/domain/prices";
import { AdminList, useRun } from "./AdminList";

/** Each price in its own currency (owner 2026-12-09: $ for exports, or Rs). */
/** Readable sheet text (owner 2026-12-09: "font readable"); long names wrap, every cell starts at the top. */
const SHEET = "text-[15px] text-black !align-top phone:text-[11px]";
const WRAP = `${SHEET} !whitespace-normal`;
const COLUMNS: Column<PriceListRow>[] = [
  { key: "group", header: "Category", cell: (r) => r.group, className: SHEET },
  // Under its "Single Piece" / "Kit" heading (owner 2026-12-09), so no Kit tag here.
  // Phones too: Fabric in its own column, smaller text so all four fit (owner 2026-12-09).
  // A kit: each piece on its own line, its fabric named by product (owner 2026-12-09).
  { key: "item", header: "Item", cell: (r) => <Lines lines={r.pieces.map(pieceLabel)} />, className: WRAP },
  { key: "fabric", header: "Fabric", cell: (r) => <Lines lines={fabricLines(r.pieces)} />, className: WRAP },
  { key: "price", header: "Price", cell: (r) => <PriceLines r={r} />, className: `${SHEET} whitespace-nowrap` },
];

type Piece = { productId: string; styleId: string; fabric: string };
const blank: Piece = { productId: "", styleId: "", fabric: "" };

/**
 * One price row (owner 2026-12-09): Single piece or Kit (a pair). Category first (once, also for a kit), then for each
 * piece Product → Style → Fabric, then the normal price and the Oversize prices ("+ 2XL", "+ 3XL"…; owner 2026-12-09: "OverSize", not "extra size").
 * On a kit an Oversize price is the whole kit's price in that size (both pieces).
 */
function PriceForm({ customerId, lastCurrency, row, styles, fabrics, close }: {
  customerId: string; lastCurrency: Currency; row: PriceListRow | null; styles: CustomerStyleRow[]; fabrics: CustomerFabricRow[]; close: () => void;
}) {
  const { run, error, pending } = useRun();
  const [kind, setKind] = useState<PriceKind>(row?.kind ?? "single");
  // Owner 2026-12-09: $ or Rs on each price; a new one starts with the customer's last choice.
  const [currency, setCurrency] = useState<Currency>(row?.currency ?? lastCurrency);
  const [groupId, setGroupId] = useState(row?.groupId ?? "");
  const [pieces, setPieces] = useState<Piece[]>(row ? row.pieces.map(({ productId, styleId, fabric }) => ({ productId, styleId, fabric })) : [blank]);
  const [price, setPrice] = useState(row ? priceInput(row.price, row.currency) : "");
  const [extra, setExtra] = useState<{ size: string; price: string }[]>(row?.sizePrices.map((x) => ({ size: x.size, price: priceInput(x.price, row.currency) })) ?? []);
  // Owner 2026-12-09: Save stays disabled until something changes; a real save closes the panel.
  const snapshot = JSON.stringify({ kind, currency, groupId, pieces, price, extra });
  const [initial] = useState(snapshot);
  const changed = !row || snapshot !== initial;
  const sign = currencySign(currency);
  const step = currency === "PKR" ? 1 : 0.01;

  // Styles on for this customer (and the row's own, even if switched off since), grouped Category → Product → Style.
  const mine = new Set(row?.pieces.map((p) => p.styleId));
  const usable = styles.filter((s) => (s.on && s.active) || mine.has(s.key));
  const groups = [...new Map(usable.map((s) => [s.groupId ?? "", s.groupName ?? "Other"])).entries()];
  const inGroup = usable.filter((s) => (s.groupId ?? "") === groupId);
  const products = [...new Map(inGroup.map((s) => [s.categoryId, s.productName])).entries()];
  const fabricNames = [...new Set([...fabrics.filter((f) => f.on && f.active).map(fabricLabel), ...(row?.pieces.map((p) => p.fabric) ?? [])])];

  const setPiece = (i: number, v: Partial<Piece>) => setPieces(pieces.map((p, j) => (j === i ? { ...p, ...v } : p)));
  const changeKind = (k: PriceKind) => { setKind(k); setPieces(k === "kit" ? [pieces[0] ?? blank, pieces[1] ?? blank] : [pieces[0] ?? blank]); };
  const changeGroup = (g: string) => { setGroupId(g); setPieces(pieces.map(() => blank)); };
  const next = nextExtraSize(extra.map((x) => x.size));

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => {
      e.preventDefault();
      if (!changed) return;
      run(async () => {
        // Typed in dollars (12.50) or whole rupees; kept in cents.
        const main = readPrice(price, currency);
        if (!main.ok) return main;
        const sizes: SizePrice[] = [];
        for (const x of extra) {
          const r = readPrice(x.price, currency);
          if (!r.ok) return { ok: false as const, error: `${x.size || "Oversize"}: ${r.error}` };
          sizes.push({ size: x.size, price: r.cents });
        }
        return savePriceRow({ id: row?.id, customerId, kind, currency, pieces, price: main.cents, sizePrices: sizes });
      }, "Price saved", close);
    }}>
      {error && <ErrorBox>{error}</ErrorBox>}
      {/* Owner 2026-12-09: the two choices fill the whole width, on one line, in the app's choice style (as Printing). */}
      <Chips label="Type" value={kind} onChange={changeKind}
        options={[{ key: "single" as const, label: "Single Piece" }, { key: "kit" as const, label: "Kit (pair)" }]} />
      <Field label="Category">
        <Select value={groupId} onChange={(e) => changeGroup(e.target.value)} required={groups.length > 0}>
          <option value="">{groups.length ? "Choose a category" : "No styles on yet: switch them on in the Catalog tab"}</option>
          {groups.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </Select>
      </Field>
      {pieces.map((p, i) => {
        const pStyles = inGroup.filter((s) => s.categoryId === p.productId);
        return (
          <fieldset key={i} className="m-0 flex flex-col gap-3 border border-line p-3">
            {kind === "kit" && <legend className="px-1 text-xs font-semibold uppercase tracking-[.06em] text-muted">Piece {i + 1}</legend>}
            <Field label="Product">
              <Select value={p.productId} onChange={(e) => setPiece(i, { productId: e.target.value, styleId: "" })} required disabled={!groupId && groups.length > 0}>
                <option value="">Choose a product</option>
                {products.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </Select>
            </Field>
            <Field label="Style">
              <Select value={p.styleId} onChange={(e) => setPiece(i, { styleId: e.target.value })} required disabled={!p.productId}>
                <option value="">Choose a style</option>
                {pStyles.map((s) => <option key={s.key} value={s.key}>{s.name}{s.on && s.active ? "" : " (off)"}</option>)}
              </Select>
            </Field>
            <Field label="Fabric">
              <Select value={p.fabric} onChange={(e) => setPiece(i, { fabric: e.target.value })} required>
                <option value="">{fabricNames.length ? "Choose a fabric" : "No fabrics on yet: switch them on in the Fabrics tab"}</option>
                {fabricNames.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            </Field>
          </fieldset>
        );
      })}
      {/* Owner 2026-12-09: the currency right here (no separate setting), full width like Single Piece / Kit. */}
      <Chips label="Currency" value={currency} onChange={setCurrency}
        options={CURRENCIES.map((x) => ({ key: x, label: x === "USD" ? "$ Dollar" : "Rs Rupee" }))} />
      <Field label={kind === "kit" ? `Kit price (${sign})` : `Price (${sign})`}>
        <Input type="number" inputMode="decimal" min={0} step={step} value={price} onChange={(e) => setPrice(e.target.value)} required placeholder={currency === "PKR" ? "e.g. 1500" : "e.g. 12.50"} />
      </Field>
      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold">{kind === "kit" ? "Oversize (whole kit price)" : "Oversize"}</span>
        {extra.length === 0 && <Note>Only if bigger sizes cost more. Click the button to add 2XL, then 3XL…</Note>}
        {extra.map((x, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input aria-label={`Oversize ${i + 1}`} value={x.size} maxLength={10} className="w-24 uppercase"
              onChange={(e) => setExtra(extra.map((y, j) => (j === i ? { ...y, size: e.target.value } : y)))} required />
            <Input aria-label={`${x.size || `Oversize ${i + 1}`} price (${sign})`} type="number" inputMode="decimal" min={0} step={step} value={x.price} placeholder={sign}
              onChange={(e) => setExtra(extra.map((y, j) => (j === i ? { ...y, price: e.target.value } : y)))} required />
            <Button aria-label={`Remove ${x.size || "this size"}`} onClick={() => setExtra(extra.filter((_, j) => j !== i))}>×</Button>
          </div>
        ))}
        {extra.length < MAX_EXTRA_SIZES && (
          <Button className="self-start" onClick={() => setExtra([...extra, { size: next, price: "" }])}>+ {next || "Size"}</Button>
        )}
      </div>
      <FormButtons label={row ? "Save" : "Add price"} pending={pending} disabled={!changed} />
      {/* Owner 2026-12-09: Delete apart, bottom right, asks first (Remove next to Save read like Cancel). */}
      {row && <DeleteButton what={row.pieces.map(pieceLabel).join(" + ")} pending={pending} action={() => deletePriceRow(customerId, row.id)} onDeleted={close} />}
    </form>
  );
}

/** One customer's price list (owner 2026-12-09): single pieces and kits, by Category; the customer sees the same. */
export function PriceAdmin({ customerId, customerName, lastCurrency, rush, rows, styles, fabrics }: { customerId: string; customerName: string; lastCurrency: Currency; rush: Rush | null; rows: PriceListRow[]; styles: CustomerStyleRow[]; fabrics: CustomerFabricRow[] }) {
  return (
    <AdminList
      // Owner 2026-12-09: staff see it like the customer: every single piece, then the kits, each under its heading.
      groupOf={(r) => (r.kind === "kit" ? "Kit" : "Single Piece")}
      // Owner 2026-12-09: a sheet: half the width on a computer, full on phones and tablets.
      sheet
      // Owner 2026-12-09: "View PDF" outside the sheet, over its top right (view, print, download).
      sheetHead={<PriceSheetHead customer={customerName} />}
      sheetFoot={<RushLine rush={rush} />}
      endActions={<PriceSheetButton url={`/api/price-list?customer=${customerId}`} disabled={!rows.length} />}
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => (r ? `${r.kind === "kit" ? "Kit · " : ""}${r.pieces.map(pieceLabel).join(" + ")}` : "New price")}
      searchText={(r) => `${r.group} ${r.pieces.map((p) => `${p.product} ${p.style} ${p.fabric}`).join(" ")}`}
      filters={[
        { key: "all", label: "All", test: () => true },
        { key: "single", label: "Single Piece", test: (r: PriceListRow) => r.kind === "single" },
        { key: "kit", label: "Kit", test: (r: PriceListRow) => r.kind === "kit" },
      ]}
      newLabel="Price"
      // Owner 2026-12-09: "+ Price" up, on the chips' row (before them), not on a row of its own under them.
      chipsAbove={false}
      searchLabel="Search prices"
      empty="No prices for this customer yet. They see: Prices on request."
      panel={(r, close) => <PriceForm key={r?.id ?? "new"} customerId={customerId} lastCurrency={lastCurrency} row={r} styles={styles} fabrics={fabrics} close={close} />}
    />
  );
}
