import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { apiGet } from "@/lib/api";
import { LogoMark } from "@/components/Logo";

export const metadata: Metadata = { title: "Join team — prompt2invoice" };

const ERRORS: Record<string, string> = {
  invalid: "This invite link is invalid or has expired. Ask the plan owner for a new one.",
  inactive: "This team’s Business plan isn’t active anymore.",
  full: "All seats on this team are taken. Ask the owner to free one up.",
  error: "Something went wrong joining the team. Please try again.",
};

export default function JoinPage({ searchParams }: PageProps<"/join">) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 sm:py-20">
      <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8 ring-1 ring-slate-200">
        <LogoMark className="mb-5 h-12 w-auto" animated />
        <Suspense fallback={<h1 className="text-2xl font-bold text-navy">Join a team</h1>}>
          <JoinForm searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function JoinForm({ searchParams }: { searchParams: PageProps<"/join">["searchParams"] }) {
  const { token, error } = await searchParams;
  const t = typeof token === "string" ? token : "";
  const [invite, signedIn] = await Promise.all([
    apiGet<{ valid: boolean; ownerName?: string }>(`/team/invite?token=${encodeURIComponent(t)}`),
    cookies().then((c) => c.has("pti_session")),
  ]);
  const valid = !!invite?.valid;
  const here = `/join?token=${encodeURIComponent(t)}`;
  const message = typeof error === "string" ? ERRORS[error] : valid ? undefined : ERRORS.invalid;

  return (
    <>
      <h1 className="text-2xl font-bold text-navy">Join a Business team</h1>
      <p className="mt-2 text-sm text-slate-500">
        {invite?.ownerName ? `${invite.ownerName} invited you` : "You’ve been invited"} to a prompt2invoice
        Business plan: unlimited AI invoices, branded templates, analytics and advanced reporting.
      </p>
      {message && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{message}</p>}
      {valid && signedIn && (
        <form action="/api/team/join" method="post" className="mt-6">
          <input type="hidden" name="token" value={t} />
          <button
            type="submit"
            className="w-full rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Join team
          </button>
        </form>
      )}
      {valid && !signedIn && (
        <div className="mt-6 space-y-3">
          <Link
            href={`/signup?next=${encodeURIComponent(here)}`}
            className="block w-full rounded-full bg-brand px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-brand-dark"
          >
            Create an account to join
          </Link>
          <Link
            href={`/login?next=${encodeURIComponent(here)}`}
            className="block w-full rounded-full border border-slate-200 px-5 py-2.5 text-center text-sm font-medium text-navy hover:bg-slate-50"
          >
            I already have an account
          </Link>
        </div>
      )}
      <Link href="/" className="mt-6 inline-block text-sm text-slate-500 hover:text-navy">
        ← Back to prompt2invoice
      </Link>
    </>
  );
}
