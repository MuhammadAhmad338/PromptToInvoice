import Link from "next/link";
import { Suspense } from "react";
import { apiGet } from "@/lib/api";
import { getPlan } from "@/lib/plans";
import { LogoMark } from "@/components/Logo";

export const metadata = { title: "Subscription confirmed — prompt2invoice" };

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-20">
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
  const { txn } = await searchParams;
  const txnId = typeof txn === "string" ? txn : "";

  const session = txnId
    ? await apiGet<{ status: string | null; plan: string | null; email: string | null }>(
        `/checkout/session?txn=${encodeURIComponent(txnId)}`,
      )
    : null;

  if (!session || session.status !== "complete") {
    return (
      <Card title="We couldn’t confirm this checkout">
        <p className="text-slate-600">
          If you were charged, you’ll receive a receipt from Paddle by email.
        </p>
        <Link href="/#pricing" className="mt-6 inline-block font-medium text-brand hover:underline">
          Back to pricing
        </Link>
      </Card>
    );
  }

  const plan = getPlan(session.plan ?? "");

  return (
    <Card title={`Welcome to ${plan?.name ?? "prompt2invoice"}!`} success>
      <p className="text-slate-600">
        Your {plan?.name} features are now on for your account
        {session.email && (
          <>
            {" "}
            and a receipt was sent to <strong className="text-navy">{session.email}</strong>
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
        <Link
          href="/account"
          className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-navy hover:bg-slate-50"
        >
          View your plan
        </Link>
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
    <div className="rounded-2xl bg-white p-6 text-center sm:p-10 shadow-sm ring-1 ring-slate-200">
      {success ? (
        <div className="relative mx-auto mb-5 w-fit">
          <LogoMark className="h-14 w-auto" animated />
          <span className="absolute -bottom-1 -right-2 grid h-7 w-7 place-items-center rounded-full bg-accent text-sm font-bold text-white ring-4 ring-white">
            ✓
          </span>
        </div>
      ) : (
        <LogoMark className="mx-auto mb-5 h-12 w-auto" />
      )}
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <div className="mt-3">{children}</div>
    </div>
  );
}
