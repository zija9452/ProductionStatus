import { Suspense } from "react";
import { PendingLink } from "@/components/ui/PendingLink";
import { redirect } from "next/navigation";
import { RequestTable } from "@/components/requests/RequestTable";
import { buttonClass } from "@/components/ui/button-class";
import { listRequestPage } from "@/lib/requests/queries";
import { Callout } from "@/components/ui/Field";
import { latestTerms, listPriceRows, ownFabricGsm } from "@/lib/admin/queries";
import { SizeCharts } from "@/components/ui/SizeCharts";
import { customerCatalog } from "@/lib/requests/products";
import { fabricLabel } from "@/lib/domain/products";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireCustomer } from "@/lib/auth/guards";
import { PORTAL_TABS } from "@/lib/domain/nav";
import { ProfileForm } from "@/components/portal/ProfileForm";

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
const empty = (text = "Nothing here yet") => <EmptyState title={text} />;
const th = "border-b border-line px-2.5 py-2 text-left text-[11px] font-semibold uppercase tracking-[.06em] text-muted";
const td = "border-b border-line p-2.5 align-middle";

/** Prototype price table: Category, Fabric, 1–49 pcs, 50–199, 200+. */
async function PriceList({ customerId }: { customerId: string }) {
  const [rows, gsm] = await Promise.all([listPriceRows(customerId), ownFabricGsm(customerId)]);
  if (rows.length === 0) return <EmptyState icon="list" title="Prices on request" text="Message the admin for your prices." />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead><tr><th className={th}>Category</th><th className={th}>Fabric</th><th className={`${th} text-right`}>1–49 pcs</th><th className={`${th} text-right`}>50–199</th><th className={`${th} text-right`}>200+</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className={td}>{r.category}</td><td className={td}>{fabricLabel({ name: r.fabricName, gsm: gsm[r.fabricName] ?? null })}</td>
              <td className={`${td} text-right tabular-nums`}>{rs(r.price1)}</td>
              <td className={`${td} text-right tabular-nums`}>{rs(r.price2)}</td>
              <td className={`${td} text-right tabular-nums`}>{rs(r.price3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
    .map((s) => ({ id: `${p.id}|${s}`, label: `${p.label} · ${s}`, sizeCharts: p.sizeCharts[s] })));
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
async function Terms({ customerId }: { customerId: string }) {
  const t = await latestTerms(customerId);
  if (!t) return empty();
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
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
          rows={first.rows} total={first.total} type={type}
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
            rows={first.rows} total={first.total} withBar
            empty={<EmptyState title="Nothing in progress" text="Your mockups and orders show here with how far along they are." action={{ href: "/portal/mockup/new", label: "+ New mockup request" }} />}
          />
        );
      })()
        : tab === "price" ? <PriceList customerId={customer.id} />
        : tab === "sizing" ? <SizingSpecs customerId={customer.id} />
        : tab === "terms" ? <Terms customerId={customer.id} />
        : tab === "settings" ? <ProfileForm clubName={customer.clubName} contactName={customer.contactName} phone={customer.phone} email={user.email} /> : empty()}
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
