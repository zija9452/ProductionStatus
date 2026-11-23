import { NotFoundScreen } from "@/components/ui/NotFoundScreen";

/** A request or page the customer can't find (deleted, or a wrong link). */
export default function NotFound() {
  return <NotFoundScreen back="/portal" backLabel="Go to my requests" />;
}
