import { notFound } from "next/navigation";
import { UiReference } from "./ui-reference";

/** Development-only page that shows every building block for side-by-side checks with the prototype. */
export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <UiReference />;
}
