"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type PaddleEvent = { name?: string; data?: { transaction_id?: string } };
type PaddleJs = {
  Environment: { set(env: string): void };
  Initialize(options: {
    token: string;
    eventCallback?: (event: PaddleEvent) => void;
    checkout?: { settings?: Record<string, unknown> };
  }): void;
  Checkout: { open(options: { transactionId: string }): void };
};

declare global {
  interface Window {
    Paddle?: PaddleJs;
  }
}

const SCRIPT = "https://cdn.paddle.com/paddle/v2/paddle.js";

function loadPaddle(): Promise<PaddleJs> {
  if (window.Paddle) return Promise.resolve(window.Paddle);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (window.Paddle ? resolve(window.Paddle) : reject(new Error("Paddle.js missing")));
    script.onerror = () => reject(new Error("Couldn’t load Paddle.js"));
    document.head.appendChild(script);
  });
}

/** Only same-site paths are allowed as the place to return to. */
const safePath = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "/account";

// Paddle.js may only be initialized once per page.
let initialized = false;

export default function PaddleCheckout() {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const txn = params.get("_ptxn");
    const back = safePath(params.get("back"));
    let done = false;

    (async () => {
      if (!txn) throw new Error("This checkout link is missing its transaction. Pick a plan again.");
      const res = await fetch("/api/billing/config");
      const config = (await res.json().catch(() => ({}))) as { clientToken?: string | null; environment?: string };
      if (!config.clientToken) throw new Error("Payments aren’t set up yet (PADDLE_CLIENT_TOKEN is missing).");

      const Paddle = await loadPaddle();
      if (initialized) return Paddle.Checkout.open({ transactionId: txn });
      initialized = true;
      if (config.environment === "sandbox") Paddle.Environment.set("sandbox");
      // With _ptxn in the URL, Paddle.js opens the checkout for that transaction by itself.
      Paddle.Initialize({
        token: config.clientToken,
        checkout: { settings: { displayMode: "overlay", theme: "light", allowLogout: false } },
        eventCallback(event) {
          if (event.name === "checkout.completed") {
            done = true;
            const id = event.data?.transaction_id ?? txn;
            // An API route (proxied to the backend), not a page, so a full navigation.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.assign(`/api/checkout/complete?txn=${encodeURIComponent(id)}`);
          } else if (event.name === "checkout.closed" && !done) {
            // Backing out returns to where the user started.
            router.replace(back);
          }
        },
      });
    })().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Couldn’t open checkout. Please try again.");
    });
  }, [router]);

  return (
    <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
      {error ? (
        <>
          <h1 className="text-2xl font-bold text-navy">Couldn’t open checkout</h1>
          <p className="mt-3 text-slate-600">{error}</p>
          <Link href="/#pricing" className="mt-6 inline-block font-medium text-brand hover:underline">
            Back to pricing
          </Link>
        </>
      ) : (
        <>
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand" />
          <h1 className="mt-5 text-xl font-semibold text-navy">Opening secure checkout…</h1>
          <p className="mt-2 text-sm text-slate-500">
            Payments are processed by Paddle, our reseller and merchant of record.
          </p>
        </>
      )}
    </div>
  );
}
