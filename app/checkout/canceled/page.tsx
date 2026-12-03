import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Checkout — PromptToInvoice" };

const ERRORS: Record<string, { title: string; body: string }> = {
  not_configured: {
    title: "Payments aren’t set up yet",
    body: "STRIPE_SECRET_KEY is missing. Add it to .env.local and restart the server.",
  },
  bad_key: {
    title: "Stripe rejected the API key",
    body: "Check that STRIPE_SECRET_KEY in .env.local is a valid secret key (sk_test_… or sk_live_…).",
  },
  invalid_plan: {
    title: "Unknown plan",
    body: "Please pick a plan from the pricing section.",
  },
  portal: {
    title: "Couldn’t open billing settings",
    body: "Make sure the Customer Portal is enabled in your Stripe Dashboard (Settings → Billing → Customer portal).",
  },
  stripe_error: {
    title: "Something went wrong with checkout",
    body: "Stripe returned an error. Please try again in a moment.",
  },
};

export default function CanceledPage({ searchParams }: PageProps<"/checkout/canceled">) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-20">
      <div className="rounded-2xl bg-white p-6 text-center sm:p-10 shadow-sm ring-1 ring-slate-200">
        <Suspense fallback={<h1 className="text-2xl font-bold text-navy">Checkout canceled</h1>}>
          <Message searchParams={searchParams} />
        </Suspense>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/#pricing"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Back to pricing
          </Link>
          <Link
            href="/create"
            className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-navy hover:bg-slate-50"
          >
            Keep using Starter
          </Link>
        </div>
      </div>
    </main>
  );
}

async function Message({
  searchParams,
}: {
  searchParams: PageProps<"/checkout/canceled">["searchParams"];
}) {
  const { error } = await searchParams;
  const info = typeof error === "string" ? ERRORS[error] : undefined;

  if (!info) {
    return (
      <>
        <h1 className="text-2xl font-bold text-navy">Checkout canceled</h1>
        <p className="mt-3 text-slate-600">No worries, you haven’t been charged.</p>
      </>
    );
  }
  return (
    <>
      <h1 className="text-2xl font-bold text-navy">{info.title}</h1>
      <p className="mt-3 text-slate-600">{info.body}</p>
    </>
  );
}
