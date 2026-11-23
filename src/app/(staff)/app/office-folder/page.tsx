import { OfficeFolderCheck } from "./office-folder-check";
import { requireStaff } from "@/lib/auth/guards";
import { roleName } from "@/lib/domain/roles";

export default async function OfficeFolderPage() {
  const { user, activeRole } = await requireStaff("/app/office-folder");
  return (
    <>
      <p className="m-0 text-xs text-muted"><span className="font-mono uppercase tracking-[.1em]">{roleName(activeRole, user.department)}</span> · Order print files are saved on the local server \\srv-1\F, in its JNS Portal folder</p>
      <OfficeFolderCheck />
    </>
  );
}
