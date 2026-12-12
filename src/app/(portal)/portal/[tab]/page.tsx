import { Fragment, Suspense } from "react";
import { PendingLink } from "@/components/ui/PendingLink";
import { redirect } from "next/navigation";
import { RequestTable } from "@/components/requests/RequestTable";
import { buttonClass } from "@/components/ui/button-class";
import { listRequestPage } from "@/lib/requests/queries";
import { Callout } from "@/components/ui/Field";
import { awaitingPage, awaitingTotal, latestTerms, listPriceRows, rushCharge } from "@/lib/admin/queries";
import { InvoicesView } from "@/components/portal/InvoicesView";
import { billingCards, dueByCurrency, invoicePage, proofPage } from "@/lib/billing/queries";
import { fabricLines, pieceLabel } from "@/lib/domain/prices";
import { Lines, PriceLines } from "@/components/ui/PriceLines";
import { PriceSheetButton } from "@/components/ui/PriceSheetButton";
import { PriceSheetHead, RushLine } from "@/components/ui/PriceSheetHead";
import { SizeCharts } from "@/components/ui/SizeCharts";
import { customerCatalog } from "@/lib/requests/products";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireCustomer } from "@/lib/auth/guards";
import { PORTAL_TABS } from "@/lib/domain/nav";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { SecuritySettings } from "@/components/portal/SecuritySettings";

const empty = (text = "Nothing here yet") => <EmptyState title={text} />;
// The same cells as Admin's sheet (DataTable `grid`), so staff and customers see one look (owner 2026-12-09).
const th = "border border-[#8a8f94] bg-[#e8e8e8] px-3 py-[11px] text-left text-[14px] font-bold uppercase tracking-[.06em] text-black phone:px-1.5 phone:py-2 phone:text-[9.5px] phone:tracking-[.02em]";
const td = "border border-[#8a8f94] px-3 py-2.5 align-top text-[15px] text-black phone:px-1.5 phone:text-[11px]";
const groupRow = "border border-[#5f6368] bg-[#5f6368] px-4 py-2 text-center font-display text-sm font-bold uppercase tracking-[.08em] text-white phone:py-1.5 phone:text-[11.5px]";

/**
 * The customer's price list (owner 2026-12-09), the same as Admin's: every single piece first, then the kits under
 * their own heading; each item's normal price with its Oversize prices underneath. "View PDF" shows it as a sheet.
 */
async function PriceList({ customerId, customerName }: { customerId: string; customerName: string }) {
  const [rows, rush] = await Promise.all([listPriceRows(customerId), rushCharge(customerId)]);
  if (rows.length === 0) return <EmptyState icon="list" title="Prices on request" text="Message the admin for your prices." />;
  const parts = [["Single Piece", rows.filter((r) => r.kind === "single")], ["Kit", rows.filter((r) => r.kind === "kit")]] as const;
  return (
    // Owner 2026-12-09: a sheet, like Admin's: title over the table, full width, no border round the whole list.
    // "Download PDF" outside the sheet, over its top right: customers save it straight away (owner 2026-12-09).
    <div className="flex flex-col gap-3">
      <div className="flex justify-end"><PriceSheetButton url="/api/price-list?v=1" download /></div>
      <div className="flex flex-col">
        <PriceSheetHead customer={customerName} />
        {/* One table, the column headings once, a "Single Piece" / "Kit" row before each part: as Admin's. */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead><tr><th className={th}>Category</th><th className={th}>Item</th><th className={th}>Fabric</th><th className={th}>Price</th></tr></thead>
            <tbody>
              {parts.filter(([, list]) => list.length).map(([title, list]) => (
                <Fragment key={title}>
                  <tr><td colSpan={4} className={groupRow}>{title}</td></tr>
                  {list.map((r) => (
                    <tr key={r.id}>
                      <td className={td}>{r.group}</td>
                      <td className={td}><Lines lines={r.pieces.map(pieceLabel)} /></td>
                      <td className={td}><Lines lines={fabricLines(r.pieces)} /></td>
                      <td className={`${td} whitespace-nowrap`}><PriceLines r={r} /></td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <RushLine rush={rush} />
      </div>
    </div>
  );
}

/**
 * Sizing specs (spec 011): per product, the customer's own size chart or else the company one.
 * Mockup patterns and patterns are staff only and never shown here.
 */
async function SizingSpecs({ customerId }: { customerId: string }) {
  // One entry per article and style that has a size chart (owner 2026-10-27: each style has its own).
  const products = (await customerCatalog(customerId)).flatMap((p) => p.styles
    .filter((s) => p.sizeCharts[s]?.length)
    // The Category first (owner 2026-12-11): the same article ("Jersey") can be in more than one Category.
    .map((s) => ({ id: `${p.id}|${s}`, label: [p.groups[0]?.name, p.label, s].filter(Boolean).join(" · "), sizeCharts: p.sizeCharts[s] })));
  return (
    <>
      <p className="m-0 text-xs text-muted">Size charts for our articles and styles. Open one to see its measurements.</p>
      {products.length === 0 ? empty() : (
        <div className="flex flex-col gap-2">
          {products.map((p) => (
            <details key={p.id} className="rounded-lg border border-line bg-surface px-4 py-3">
              <summary className="cursor-pointer font-semibold">{p.label}</summary>
              <div className="mt-2.5"><SizeCharts charts={p.sizeCharts} /></div>
            </details>
          ))}
        </div>
      )}
      <Callout>Your size isn&apos;t listed? Write it in the overall notes of your request and our admin will contact you.</Callout>
    </>
  );
}

/** Prototype terms panel, newest published version. */
/** Initials for the profile square: "Lions Club" → "LC". */
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";

/**
 * Settings (owner 2026-12-11: a real app's settings look): a header with the club's initials, name and email; then
 * a side menu (a row of links on a phone) and the cards: Profile, Login, Password.
 */
async function Settings({ email, customer }: {
  email: string; customer: { clubName: string; contactName: string; phone: string; createdAt: Date };
}) {
  const since = customer.createdAt.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const menu = [["#profile", "Profile"], ["#login", "Login"], ["#password", "Password"]] as const;
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="flex items-center gap-4 border border-line bg-surface px-5 py-4 phone:px-4">
        <span aria-hidden className="grid size-14 flex-none place-items-center bg-ink font-display text-xl font-bold text-surface phone:size-11 phone:text-base">
          {initials(customer.clubName)}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-display text-lg font-bold">{customer.clubName}</span>
          <span className="truncate text-sm text-muted">{customer.contactName ? `${customer.contactName} · ` : ""}{email}</span>
          <span className="text-xs text-muted">Customer since {since}</span>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label="Settings" className="md:sticky md:top-20 md:self-start">
          <ul className="m-0 flex list-none gap-1 overflow-x-auto p-0 md:flex-col">
            {menu.map(([href, label]) => (
              <li key={href}>
                <a href={href} className="block whitespace-nowrap border-l-2 border-transparent px-3 py-2 text-sm font-semibold text-muted no-underline hover:border-accent hover:bg-sunken hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-col gap-5">
          <ProfileForm clubName={customer.clubName} contactName={customer.contactName} phone={customer.phone} />
          <SecuritySettings email={email} />
        </div>
      </div>
    </div>
  );
}

async function Terms({ customerId }: { customerId: string }) {
  const t = await latestTerms(customerId);
  if (!t) return empty();
  return (
    <div className="flex flex-col gap-3">
      {t.body.split("\n").filter(Boolean).map((line, i) => <p key={i} className="m-0">{line}</p>)}
      <p className="m-0 text-xs text-muted">Version {t.version}</p>
    </div>
  );
}

/** Tab headings as in the prototype; request tabs arrive with features 003–009. */
async function TabBody({ tab }: { tab: string }) {
  if (tab === "mockup" || tab === "order") {
    const isM = tab === "mockup";
    const type = isM ? "mockup" as const : "order" as const;
    const first = await listRequestPage({ customerId: (await requireCustomer()).customer.id }, { type });
    const label = `+ New ${type} request`;
    return (
      <>
        {/* The page's name is in the top bar (owner 2026-11-06); an empty list shows the button in its middle instead. */}
        {first.total > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <PendingLink href={`/portal/${tab}/new`} className={buttonClass("primary")}>{label}</PendingLink>
          </div>
        )}
        <RequestTable
          rows={first.rows} total={first.total} orderTotal={first.orderTotal} type={type}
          empty={
            <EmptyState
              icon={isM ? "pencil" : "box"}
              title={isM ? "No mockup requests yet" : "No orders yet"}
              text={isM
                ? "Tell us what you want made. Our designers send you mockups to approve, then you can order."
                : "Once a mockup is approved, order it here with sizes and quantities."}
              action={{ href: `/portal/${tab}/new`, label }}
            />
          }
        />
      </>
    );
  }
  const { user, customer } = await requireCustomer();
  return (
    <>
      {tab === "status" ? await (async () => {
        const first = await listRequestPage({ customerId: customer.id });
        return (
          <RequestTable
            rows={first.rows} total={first.total} orderTotal={first.orderTotal} withBar
            empty={<EmptyState title="Nothing in progress" text="Your mockups and orders show here with how far along they are." action={{ href: "/portal/mockup/new", label: "+ New mockup request" }} />}
          />
        );
      })()
        : tab === "price" ? <PriceList customerId={customer.id} customerName={customer.clubName} />
        : tab === "sizing" ? <SizingSpecs customerId={customer.id} />
        : tab === "invoices" ? <Invoices customerId={customer.id} />
        : tab === "terms" ? <Terms customerId={customer.id} />
        : tab === "settings" ? <Settings email={user.email} customer={customer} /> : empty()}
    </>
  );
}

async function PortalTabBody({ params }: { params: PageProps<"/portal/[tab]">["params"] }) {
  const { tab } = await params;
  if (!PORTAL_TABS.some((t) => t.tab === tab)) redirect("/portal/status");
  return <TabBody tab={tab} />;
}

/** Customer data is read per request behind Suspense (Cache Components). */
export default function PortalTab({ params }: PageProps<"/portal/[tab]">) {
  return (
    <Suspense fallback={<p className="m-0 text-xs text-muted">Loading…</p>}>
      <PortalTabBody params={params} />
    </Suspense>
  );
}


/**
 * Invoices (owner 2026-12-09), like a real billing page: tabs "Invoices" (the bills we issue, owner 2026-12-10) and "Not invoiced yet"
 * (each order's price summary until it is invoiced), each with its total and its documents to view or download.
 */
async function Invoices({ customerId }: { customerId: string }) {
  // Invoices open on "This month" too (owner 2026-12-10); `allInvoices` is how many there are in all (the tab's count).
  const [first, all, invoices, allInvoices, cards, proofs, due] = await Promise.all([awaitingPage(customerId, { range: "month" }), awaitingTotal(customerId),
    invoicePage({ customerId, range: "month" }), invoicePage({ customerId }).then((x) => x.total), billingCards(customerId), proofPage({ customerId }), dueByCurrency(customerId)]);
  return <InvoicesView first={first} count={all.count} pieces={all.pieces} awaitingTotal={all.text} invoices={invoices} invoiceCount={allInvoices} owed={cards.unpaid} proofs={proofs} due={due} />;
}
