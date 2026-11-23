import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";

export default async function AdministrationIndex() {
  await requireAdmin("/app/administration");
  redirect("/app/administration/users");
}
