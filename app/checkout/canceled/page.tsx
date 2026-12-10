import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoMark } from "@/components/Logo";

export const metadata = { title: "Checkout — prompt2invoice" };

const ERRORS: Record<string, { title: string; body: string }> = {
  not_configured: {
    title: "Payments aren’t set up yet",
    body: "PADDLE_API_KEY or a PADDLE_PRICE_… id is missing in the API’s environment variables.",
  },
  bad_key: {
    title: "Paddle rejected the API key",
    body: "Check that PADDLE_API_KEY is a valid key (pdl_sdbx_apikey_… for sandbox, pdl_live_apikey_… for live).",
  },
  checkout_not_enabled: {
    title: "Paid plans aren’t available yet",
    body: "We’re finishing setting up payments. Please check back soon; the free Starter plan works in the meantime.",
  },
  no_payment_link: {
    title: "Checkout isn’t set up yet",
    body: "Set a default payment link in Paddle (Checkout → Checkout settings) pointing to this site’s /pay page.",
  },
  invalid_plan: {
    title: "Unknown plan",
    body: "Please pick a plan from the pricing section.",
  },
  portal: {
    title: "Couldn’t open billing settings",
    body: "Paddle couldn’t open the billing portal. Please try again in a moment.",
  },
  payment_error: {
    title: "Something went wrong with checkout",
    body: "Our payment provider returned an error. Please try again in a moment.",
  },
};

export default function CanceledPage({ searchParams }: PageProps<"/checkout/canceled">) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-20">
      <div className="rounded-2xl bg-white p-6 text-center sm:p-10 shadow-sm ring-1 ring-slate-200">
        <LogoMark className="mx-auto mb-5 h-12 w-auto" />
        <Suspense fallback={<h1 className="text-2xl font-bold text-navy">Checkout</h1>}>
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

  // Backing out of Paddle checkout returns to the original page; this page only explains errors.
  if (!info) redirect("/account");
  return (
    <>
      <h1 className="text-2xl font-bold text-navy">{info.title}</h1>
      <p className="mt-3 text-slate-600">{info.body}</p>
    </>
  );
}
