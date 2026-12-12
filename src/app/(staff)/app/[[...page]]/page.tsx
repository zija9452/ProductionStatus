import { ListSkeleton } from "@/components/ui/Loaders";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EmptyState, Tiles } from "@/components/ui/Layout";
import { CustomerApprovals } from "@/components/work/CustomerApprovals";
import { AfterApprovalChanges } from "@/components/work/AfterApprovalChanges";
import { changeRequests, resolvedChangePage, tpChangeRequests, tpResolvedChangeList, waitingCount } from "@/lib/requests/customer-approvals";
import { WorkList } from "@/components/work/WorkList";
import { requireStaff } from "@/lib/auth/guards";
import { inboxCfEntries, inboxHasConfirmations, inboxShortfalls, listFilter, sfFilter } from "@/lib/requests/lists";
import { listShortfallPage, type SfFilter } from "@/lib/requests/shortfalls";
import { FaultBars } from "@/components/work/FaultBars";
import { ShortfallList } from "@/components/work/ShortfallList";
import { StageTabs } from "@/components/work/StageTabs";
import { ConfirmationList } from "@/components/work/ConfirmationList";
import { inboxConfirmations, listConfirmations } from "@/lib/requests/confirmations";
import { listRequestPage, type ListFilter } from "@/lib/requests/queries";
import { overviewTiles } from "@/lib/requests/page-counts";
import { estimateOrders } from "@/lib/requests/fabric-use";
import { FabricUse } from "@/components/work/FabricUse";
import { ProductionBoard, StraightToCutting } from "@/components/work/Production";
import { defaultPage, navFor } from "@/lib/domain/nav";
import { roleName, type Stage } from "@/lib/domain/roles";
import { isStage } from "@/lib/domain/production";
import { ShipmentPhotos, Shipments } from "@/components/work/Shipments";
import { masterLists } from "@/lib/requests/master-order";
import { activeCouriers, listShipments, nextShipmentCode, shippableByCustomer } from "@/lib/requests/shipments";

type Filter = ListFilter;

/**
 * A request list. The Inbox (open work, grouped by reason) loads whole; every other list comes 100 at a time from the
 * server (owner 2026-10-27), with search and Mockups/Orders on the server too.
 */
async function ListFor({ filter, page, empty, ordersOnly, stage, prodStage, camera, sf, dept, cf, cfe }: { dept?: "mockup" | "order"; filter: Filter; page: string; empty: string; ordersOnly: boolean; stage?: "transfer" | "cutting"; prodStage?: Stage; camera?: boolean; sf?: { filter: SfFilter; page: string } | null;
  /** Confirmations with this viewer now (owner 2026-11-20): Admin's Inbox, the Filing Incharge's Inbox, a Filing Designer's My tasks. */
  cf?: { role: string; department: string | null; userId: string } | null;
  /** Confirmation entries to check (owner 2026-11-21): the Checker's Inbox and a designer's To check, apart from shortfalls. */
  cfe?: { filter: SfFilter; page: string } | null }) {
  // Filing Incharge's Inbox and Filing Designer's My tasks (owner 2026-11-18): design shortfalls as a chip and under
  // the list, not their own page.
  // 50 at a time from the server (owner 2026-11-18), like the orders.
  const sfs = sf ? await listShortfallPage(sf.filter) : null;
  const shortfalls = sf && sfs ? {
    count: sfs.total,
    list: <ShortfallList rows={sfs.rows} paging={sfs} page={sf.page} empty="No design shortfalls." />,
    fit: <ShortfallList fit rows={sfs.rows} paging={sfs} page={sf.page} empty="No design shortfalls." />,
  } : undefined;
  const cfs = cf ? await inboxConfirmations(cf) : null;
  // The entries to check use the same list as shortfalls (one component), under their own Confirmations chip.
  const cfes = cfe ? await listShortfallPage(cfe.filter) : null;
  const confirmations = cfs ? {
    count: cfs.length,
    list: <ConfirmationList inbox rows={cfs} canCreate={false} empty="No confirmations with you." />,
    fit: <ConfirmationList inbox rows={cfs} canCreate={false} empty="No confirmations with you." />,
  } : cfe && cfes ? {
    count: cfes.total,
    list: <ShortfallList rows={cfes.rows} paging={cfes} page={cfe.page} empty="No confirmations to check." />,
    fit: <ShortfallList fit rows={cfes.rows} paging={cfes} page={cfe.page} empty="No confirmations to check." />,
  } : undefined;
  // Every list, Admin's Inbox too (owner 2026-11-18), loads 100 at a time; search and chips go to the server.
  // Admin's All Orders and Inbox (Admin-only pages): each order part's amount (owner 2026-12-09).
  const first = await listRequestPage(filter, {}, { amounts: page === "orders" || page === "inbox" });
  return <WorkList rows={first.rows} empty={empty} paging={{ page, total: first.total, counts: first.counts }} only={filter.type ?? dept} ordersOnly={ordersOnly} stage={stage} prodStage={prodStage} camera={camera}
    allOrders={page === "orders" || page === "inbox"} add={page === "orders" ? "Add Order" : page === "mockups" ? "Add Mockup" : page === "samples" ? "Add Sample" : undefined} shortfalls={shortfalls} confirmations={confirmations} />;
}

/**
 * Printing, Transfer and Cutting queue (owner 2026-11-11): tabs All / Shortfall / Test print with pending counts.
 * The stage's shortfalls live here now, not on their own sidebar page.
 */
async function StageQueue({ filter, sf, sfPage = "shortfalls", page, empty, stage, prodStage }: { filter: Filter; sf: SfFilter;
  /** The shortfall list key its paging and side panel read with (sfFilter): Admin's stage page is "shortfalls@<stage>". */
  sfPage?: string; page: string; empty: string; stage?: "transfer" | "cutting"; prodStage?: Stage }) {
  const [all, tests, sfs] = await Promise.all([listRequestPage(filter), listRequestPage({ ...filter, testPrintOnly: true }), listShortfallPage(sf)]);
  return (
    <StageTabs counted={page === "queue"} counts={{ orders: all.total, tests: tests.total, shortfalls: sfs.open }}
      orders={<WorkList rows={all.rows} empty={empty} paging={{ page, total: all.total, counts: all.counts }} ordersOnly stage={stage} prodStage={prodStage} />}
      ordersFit={<WorkList fit rows={all.rows} empty={empty} paging={{ page, total: all.total, counts: all.counts }} ordersOnly stage={stage} prodStage={prodStage} />}
      shortfallsFit={<ShortfallList fit rows={sfs.rows} paging={sfs} page={sfPage} empty="No shortfalls at this stage." />}
      // Test prints never reach Receiving (owner 2026-11-12): All and Shortfall only.
      tests={prodStage && !["printing", "transfer", "cutting"].includes(prodStage) ? null : <WorkList rows={tests.rows} empty="No test print at this stage." ordersOnly stage={stage} prodStage={prodStage} />}
      // Shortfall details are read with the stage's shortfall filter (lib/requests/lists sfFilter "shortfalls").
      shortfalls={<ShortfallList rows={sfs.rows} paging={sfs} page={sfPage} empty="No shortfalls at this stage." />} />
  );
}

/**
 * A stage's Completed page (owner 2026-11-13): the same tabs as its queue, All · Shortfall · Test print (Printing,
 * Transfer, Cutting), with what this stage finished.
 */
async function CompletedTabs({ filter, page, empty, stage }: { filter: Filter; page: string; empty: string; stage: Stage }) {
  const tp = stage === "printing" || stage === "transfer" || stage === "cutting" ? stage : null;
  const [all, tests, sfs] = await Promise.all([
    listRequestPage(filter), tp ? listRequestPage({ ...filter, completedTestPrint: tp }) : null, listShortfallPage({ done: stage }),
  ]);
  const st = stage === "transfer" || stage === "cutting" ? stage : undefined;
  return (
    <StageTabs counted={false} counts={{ orders: all.total, tests: tests?.total ?? 0, shortfalls: sfs.total }}
      orders={<WorkList rows={all.rows} empty={empty} paging={{ page, total: all.total, counts: all.counts }} ordersOnly stage={st} prodStage={stage} />}
      ordersFit={<WorkList fit rows={all.rows} empty={empty} paging={{ page, total: all.total, counts: all.counts }} ordersOnly stage={st} prodStage={stage} />}
      shortfallsFit={<ShortfallList fit rows={sfs.rows} paging={sfs} page="shortfalls-done" empty="No shortfall completed yet." />}
      tests={tests ? <WorkList rows={tests.rows} empty="No test print completed yet." ordersOnly stage={st} prodStage={stage} /> : null}
      shortfalls={<ShortfallList rows={sfs.rows} paging={sfs} page="shortfalls-done" empty="No shortfall completed yet." />} />
  );
}

/** Shipment's shipments and its form (owner 2026-11-17); Admin sees the same under Production → Shipment. */
async function ShipmentsFor({ admin }: { admin: boolean }) {
  const [rows, customers, couriers, next, master] = await Promise.all([
    listShipments(), shippableByCustomer(), activeCouriers(), nextShipmentCode(), admin ? masterLists() : null,
  ]);
  return <Shipments rows={rows} customers={customers} couriers={couriers} next={next} master={master} admin={admin} />;
}

/** Shipment Pictures (owner 2026-11-23): shipments still without pictures, or the ones it saved. */
async function ShipmentPhotosFor({ saved, empty }: { saved: boolean; empty: string }) {
  return <ShipmentPhotos rows={await listShipments(saved ? "photographed" : "to_photograph")} saved={saved} empty={empty} />;
}

async function ShortfallsFor({ filter, page, empty, create }: { filter: SfFilter; page: string; empty: string; create: boolean }) {
  // Admin's list opens on Open (its first chip), 50 at a time like every list (owner 2026-11-18).
  const first = await listShortfallPage(filter, "all" in filter ? { status: "open" } : {});
  return <ShortfallList rows={first.rows} paging={first} page={page} empty={empty} filters={"all" in filter} create={create} />;
}

/** The Confirmations page: the open ones first (its first chip), "+ Create confirmation" for a Filing Designer. */
async function ConfirmationsFor({ role, department, userId, roles, empty }: { role: string; department: string | null; userId: string; roles: string[]; empty: string }) {
  const rows = await listConfirmations({ role, department, userId }, "open");
  return <ConfirmationList rows={rows} canCreate={department === "filing" && roles.includes("designer")} empty={empty} />;
}

/** Resolves /app/<page> for the active role; other pages redirect to the role's default page. */
async function StaffPageBody({ params }: { params: PageProps<"/app/[[...page]]">["params"] }) {
  const segments = (await params).page ?? [];
  if (segments.length === 0) {
    const { user, activeRole } = await requireStaff();
    redirect(defaultPage(activeRole, user.department));
  }
  const page = segments.join("/");
  const { user, activeRole } = await requireStaff(`/app/${page}`);
  const item = navFor(activeRole, user.department).find((n) => n.page === page)!;
  const eyebrow = roleName(activeRole, user.department) + (activeRole === "designer" ? ` · ${user.name}` : "");

  return (
    <>
      {/* The page name is in the top bar (owner 2026-10-29); the role and what the page is for stay here. */}
      {/* Not on Admin's Shortfalls page (owner 2026-11-21) or Overview (owner 2026-11-25). */}
      {!(activeRole === "admin" && (page === "shortfalls" || page === "overview")) && (
        <p className="m-0 text-xs text-muted"><span className="font-mono uppercase tracking-[.1em]">{eyebrow}</span>{item.subtitle && <> · {item.subtitle}</>}</p>
      )}
      {page === "overview" && (
        <Tiles items={await overviewTiles(user.id)} />
      )}
      {/* Fabric use (spec 017, owner 2026-11-24): how much fabric orders take or took. */}
      {page === "overview" && activeRole === "admin" && <FabricUse orders={await estimateOrders()} />}
      {activeRole === "cutting" && page === "queue" && <StraightToCutting />}
      {activeRole === "admin" && page === "shortfalls" && <FaultBars />}
      {/* With customers (owner 2026-11-03): recording a customer's answer sits above the list. */}
      {activeRole === "admin" && page === "with-customers" && <CustomerApprovals count={await waitingCount()} />}
      {/* After approval changes (owner 2026-11-05): its own page, customers' change requests on approved articles. */}
      {activeRole === "admin" && page === "after-approval" ? <AfterApprovalChanges {...await Promise.all([changeRequests(), resolvedChangePage(), tpChangeRequests(), tpResolvedChangeList()]).then(([rows, resolved, tp, tpDone]) => ({ rows, resolved, tp, tpDone }))} empty={item.empty} />
        : activeRole === "admin" && page === "production" ? <ProductionBoard />
        // Admin's Production → Shipment Pictures (owner 2026-11-24): exactly the Shipment Pictures user's list, like the
        // other stages.
        : activeRole === "shipment_photos" || (activeRole === "admin" && page === "production/shipment-pictures") ? <ShipmentPhotosFor saved={page === "saved"} empty={item.empty} />
        : (activeRole === "shipment" && page === "queue") || (activeRole === "admin" && page === "production/shipment") ? <ShipmentsFor admin={activeRole === "admin"} /> : (() => {
        // Spec 016 (owner 2026-11-19): confirmations on their own page; the Filing Designer creates them here.
        if (page === "confirmations") return <ConfirmationsFor role={activeRole} department={user.department} userId={user.id} roles={user.roles} empty={item.empty} />;
        const sf = sfFilter(activeRole, user.department, user.id, page);
        if (sf) return <ShortfallsFor filter={sf} page={page} empty={item.empty} create={activeRole === "admin" && "all" in sf} />;
        const filter = listFilter(activeRole, user.department, user.id, page);
        const tabbedSf = page === "queue" && isStage(activeRole as never) && activeRole !== "shipment"
          ? sfFilter(activeRole, user.department, user.id, "shortfalls") : null;
        if (filter && tabbedSf) {
          return <StageQueue filter={filter} sf={tabbedSf} page={page} empty={item.empty} stage={activeRole === "transfer" || activeRole === "cutting" ? activeRole : undefined}
            prodStage={activeRole as Stage} />;
        }
        if (filter && page === "completed" && isStage(activeRole as never) && activeRole !== "shipment") {
          return <CompletedTabs filter={filter} page={page} empty={item.empty} stage={activeRole as Stage} />;
        }
        // Admin's Production → <stage> (owner 2026-11-12): only orders (mockups never reach production), and the same
        // tabs as that stage (All · Shortfall, Test print up to Cutting; Shipment none).
        const adminStage = activeRole === "admin" && page.startsWith("production/") ? page.slice("production/".length) : "";
        if (filter && isStage(adminStage as never)) {
          const st = adminStage as Stage;
          return st === "shipment"
            ? <ListFor filter={filter} page={page} empty={item.empty} ordersOnly prodStage={st} />
            : <StageQueue filter={filter} sf={{ at: st }} sfPage={`shortfalls@${st}`} page={page} empty={item.empty} stage={st === "transfer" || st === "cutting" ? st : undefined} prodStage={st} />;
        }
        // Design shortfalls as a chip on the Filing Incharge's Inbox and the Filing Designer's My tasks.
        const inboxSf = inboxShortfalls(activeRole, user.department, user.id, page);
        const cfInbox = inboxHasConfirmations(activeRole, user.department, page)
          ? { role: activeRole, department: user.department, userId: user.id } : null;
        const cfEntries = inboxCfEntries(activeRole, user.department, user.id, page);
        return filter ? <ListFor sf={inboxSf} cf={cfInbox} cfe={cfEntries} filter={filter} page={page} empty={item.empty} ordersOnly={isStage(activeRole as never) || activeRole === "camera"} camera={activeRole === "camera"} stage={activeRole === "transfer" || activeRole === "cutting" ? activeRole : undefined}
          prodStage={isStage(activeRole as never) ? activeRole as Stage : undefined}
          // A designer's My tasks has no kind (owner 2026-11-03: either kind can come); their department's is theirs.
          dept={user.department === "filing" ? "order" : user.department === "mockup" ? "mockup" : undefined} />
          // Overview has only its tiles (owner 2026-11-21: no empty box under them).
          : page === "overview" ? null : <EmptyState>{item.empty}</EmptyState>;
      })()}
    </>
  );
}

/** Request data is read per request behind Suspense (Cache Components: nothing request-specific in the static shell). */
export default function StaffPage({ params }: PageProps<"/app/[[...page]]">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <StaffPageBody params={params} />
    </Suspense>
  );
}
