import type { Metadata } from "next";
import PaddleCheckout from "@/components/PaddleCheckout";

export const metadata: Metadata = {
  title: "Checkout — PromptToInvoice",
  robots: { index: false },
};

/**
 * Paddle's "Default payment link". The API creates the transaction and sends the browser here
 * with ?_ptxn=<transaction id>; Paddle.js then opens its checkout overlay for it.
 */
export default function PayPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-20">
      <PaddleCheckout />
    </main>
  );
}
