import { ListSkeleton } from "@/components/ui/Loaders";
import { StylesAdmin } from "@/components/admin/StylesAdmin";
import { FabricsAdmin } from "@/components/admin/FabricsAdmin";
import { PanelSizesAdmin } from "@/components/admin/PanelSizesAdmin";
import { GarmentWeightsAdmin } from "@/components/admin/GarmentWeightsAdmin";
import { CustomersAdmin } from "@/components/admin/CustomersAdmin";
import { MachinesAdmin } from "@/components/admin/MachinesAdmin";
import { CouriersAdmin } from "@/components/admin/CouriersAdmin";
import { SizesAdmin } from "@/components/admin/SizesAdmin";
import { CustomerCatalogAdmin } from "@/components/admin/CustomerCatalogAdmin";
import { CustomerPicker } from "@/components/admin/CustomerPicker";
import { Note } from "@/components/ui/Field";
import { EmployeesAdmin, PrintingAdmin } from "@/components/admin/ProductionAdmin";
import { PRINT_KINDS } from "@/lib/domain/printing";
import { TRANSFER_KINDS } from "@/lib/domain/transfer";
import { TermsAdmin } from "@/components/admin/TermsAdmin";
import { UsersAdmin } from "@/components/admin/UsersAdmin";
import { Suspense } from "react";
import * as Q from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/guards";
import { ADMIN_SECTIONS, OLD_CATALOG_SECTIONS, type AdminSection } from "@/lib/domain/nav";
import { notFound, redirect } from "next/navigation";
import { DepartmentsAdmin } from "@/components/admin/DepartmentsAdmin";
import { SettingsAdmin } from "@/components/admin/SettingsAdmin";
import { InstructionsAdmin } from "@/components/admin/InstructionsAdmin";
import { ShortfallReasonsAdmin } from "@/components/admin/ShortfallReasonsAdmin";
import { listShortfallReasons } from "@/app/(staff)/app/administration/shortfall-reason-actions";
import { listInstructions } from "@/app/(staff)/app/administration/instruction-actions";
import { folderPinInfo } from "@/app/(staff)/app/folder-actions";

async function Body({ section, meId, dept, pick }: { section: AdminSection; meId: string; dept: string; pick: string }) {
  switch (section) {
    case "users": return <UsersAdmin rows={await Q.listStaff()} meId={meId} />;
    case "customers": return <CustomersAdmin rows={await Q.listCustomers()} />;
    // The global catalog (spec 017): category → product → style; the category and product are picked or created in the style's form.
    case "catalog": {
      const [rows, groups, products] = await Promise.all([Q.listStyles(), Q.listGroups(), Q.listCategories()]);
      return <StylesAdmin rows={rows} groups={groups} products={products} />;
    }
    case "sizes": return <SizesAdmin rows={await Q.listSizes()} />;
    // Owner 2026-12-11: pick a customer, then the same list and form as Customers → the customer → Catalog (same data).
    case "size-specs": {
      const customers = (await Q.listCustomers()).flatMap((c) => (c.customerId ? [{ id: c.customerId, name: c.clubName ?? c.email }] : []))
        .sort((a, b) => a.name.localeCompare(b.name));
      const c = customers.find((x) => x.id === pick);
      return (
        <>
          <CustomerPicker customers={customers} value={c?.id ?? ""} />
          {c ? <CustomerCatalogAdmin key={c.id} rows={await Q.listCustomerStyles(c.id)} customerId={c.id} />
            : <Note>Choose a customer to see their styles and add their size specs.</Note>}
        </>
      );
    }
    case "fabrics": return <FabricsAdmin rows={await Q.listFabrics()} />;
    case "width-height": return <PanelSizesAdmin rows={await Q.listPanelSizes()} />;
    case "garment-weight": return <GarmentWeightsAdmin data={await Q.listGarmentWeights()} />;
    case "machines": return <MachinesAdmin rows={await Q.listMachines()} />;
    case "couriers": return <CouriersAdmin rows={await Q.listCouriers()} />;
    case "shortfall-reasons": return <ShortfallReasonsAdmin rows={await listShortfallReasons()} />;
    case "printing": {
      // Its lists, and each paper brand's sizes with their GSM as one more chip (owner 2026-11-17).
      const [opts, paper] = await Promise.all([Q.listPrintOptions(), Q.listPaperSizes()]);
      return <PrintingAdmin kinds={PRINT_KINDS} rows={opts.filter((x) => PRINT_KINDS.some((k) => k.kind === x.kind))} paper={paper} />;
    }
    case "transfer": return <PrintingAdmin kinds={TRANSFER_KINDS} rows={(await Q.listPrintOptions()).filter((x) => TRANSFER_KINDS.some((k) => k.kind === x.kind))} />;
    case "departments": {
      // Departments ▾ (owner 2026-11-14): "All departments" (none picked) adds and edits them; a department lists its workers.
      const depts = await Q.listDepartments();
      const d = depts.find((x) => x.key === dept);
      if (!d) return <DepartmentsAdmin rows={depts} />;
      return <EmployeesAdmin key={d.key} dept={d} rows={await Q.listEmployees(d.key)} />;
    }
    case "terms": return <TermsAdmin customerId={null} versions={await Q.listTerms(null)} />;
    case "settings": return <SettingsAdmin pin={await folderPinInfo()} />;
    case "instructions": return <InstructionsAdmin rows={await listInstructions()} />;
  }
}

async function Section({ params, searchParams }: PageProps<"/app/administration/[section]">) {
  const { section } = await params;
  // Departments: one department's workers at a time, picked in the sidebar (owner 2026-11-14).
  const sp = await searchParams;
  const dept = typeof sp.dept === "string" ? sp.dept : "";
  const pick = typeof sp.customer === "string" ? sp.customer : "";
  const { user } = await requireAdmin(`/app/administration/${section}`);
  // The old Categories / Products / Styles addresses open Catalog (owner 2026-11-24).
  if (OLD_CATALOG_SECTIONS.includes(section)) redirect("/app/administration/catalog");
  if (!ADMIN_SECTIONS.some((s) => s.section === section)) notFound();
  return (
    <>
      <Body section={section as AdminSection} meId={user.id} dept={dept} pick={pick} />
    </>
  );
}

/** Data is read per request behind Suspense (Cache Components: no request data in the static shell). */
export default function AdministrationSection({ params, searchParams }: PageProps<"/app/administration/[section]">) {
  return (
    <>
      <Suspense fallback={<ListSkeleton />}>
        <Section params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
