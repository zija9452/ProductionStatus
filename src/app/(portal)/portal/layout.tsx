import { Suspense, type ReactNode } from "react";
import { PageSpinner } from "@/components/ui/Loaders";
import { PortalShell } from "@/components/portal/PortalShell";
import { ToastProvider } from "@/components/ui/Toast";
import { requireCustomer } from "@/lib/auth/guards";
import { customerSignalId } from "@/lib/realtime/signal";
import { countRequests } from "@/lib/requests/queries";

async function CustomerFrame({ children }: { children: ReactNode }) {
  const { user, customer } = await requireCustomer();
  // Badges: requests waiting for this customer (an approval or a reply to J&S's question).
  const at = ["client", "client_q"] as const;
  const [mockup, order] = await Promise.all([
    countRequests({ customerId: customer.id, type: "mockup", at: [...at] }),
    countRequests({ customerId: customer.id, type: "order", at: [...at] }),
  ]);
  return (
    <PortalShell name={customer.clubName} contactName={customer.contactName} email={user.email} signalId={customerSignalId(customer.id)} waiting={{ mockup, order }}>
      {children}
    </PortalShell>
  );
}

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <ToastProvider>
      <Suspense fallback={<main className="relative min-h-screen bg-surface"><PageSpinner /></main>}>
        <CustomerFrame>{children}</CustomerFrame>
      </Suspense>
    </ToastProvider>
  );
}
