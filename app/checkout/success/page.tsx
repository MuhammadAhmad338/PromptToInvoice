import Link from "next/link";
import { Suspense } from "react";
import { getPlan } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";

export const metadata = { title: "Subscription confirmed — PromptToInvoice" };

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-20">
      <Suspense fallback={<Card title="Confirming your subscription…" />}>
        <SessionDetails searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SessionDetails({
  searchParams,
}: {
  searchParams: PageProps<"/checkout/success">["searchParams"];
}) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "";

  let session;
  try {
    session = sessionId ? await getStripe().checkout.sessions.retrieve(sessionId) : null;
  } catch (error) {
    console.error("Could not retrieve Checkout Session:", error);
    session = null;
  }

  if (!session || session.status !== "complete") {
    return (
      <Card title="We couldn’t confirm this checkout">
        <p className="text-slate-600">
          If you were charged, you’ll receive a receipt from Stripe by email.
        </p>
        <Link href="/#pricing" className="mt-6 inline-block font-medium text-brand hover:underline">
          Back to pricing
        </Link>
      </Card>
    );
  }

  const plan = getPlan(session.metadata?.plan ?? "");

  return (
    <Card title={`Welcome to ${plan?.name ?? "PromptToInvoice"}!`} success>
      <p className="text-slate-600">
        Your subscription is active
        {session.customer_details?.email && (
          <>
            {" "}
            and a receipt was sent to <strong className="text-navy">{session.customer_details.email}</strong>
          </>
        )}
        .
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/create"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Create an invoice
        </Link>
        <form action="/api/portal" method="post">
          <input type="hidden" name="session_id" value={sessionId} />
          <button
            type="submit"
            className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-navy hover:bg-slate-50"
          >
            Manage billing
          </button>
        </form>
      </div>
    </Card>
  );
}

function Card({
  title,
  success,
  children,
}: {
  title: string;
  success?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
      {success && (
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-green-100 text-2xl text-green-600">
          ✓
        </div>
      )}
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <div className="mt-3">{children}</div>
    </div>
  );
}
