import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { findInvite } from "@/lib/customers/invite";
import { Expired, InviteForm } from "./invite-form";

// The link holds a secret: never sent on to other sites, never indexed.
export const metadata: Metadata = { title: "Set your password", robots: { index: false, follow: false }, referrer: "no-referrer" };

async function Body({ params }: { params: PageProps<"/invite/[token]">["params"] }) {
  const { token } = await params;
  const invite = await findInvite(token);
  return invite ? <InviteForm token={token} email={invite.email} clubName={invite.clubName} /> : <Expired />;
}

/** A customer's invite link (owner 2026-12-11): choose a password, or "expired / already used". */
export default function InvitePage({ params }: PageProps<"/invite/[token]">) {
  return (
    <AuthFrame split>
      <Suspense><Body params={params} /></Suspense>
    </AuthFrame>
  );
}
