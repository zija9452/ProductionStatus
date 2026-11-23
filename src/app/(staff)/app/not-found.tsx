import { NotFoundScreen } from "@/components/ui/NotFoundScreen";

/** A staff page that does not exist (deleted request, wrong link). */
export default function NotFound() {
  return <NotFoundScreen back="/app" backLabel="Go to the dashboard" />;
}
