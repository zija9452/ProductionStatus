import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/guards";

export default async function AdministrationIndex() {
  await requireSuperAdmin("/app/administration");
  redirect("/app/administration/users");
}
