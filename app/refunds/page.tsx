import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Refund Policy — PromptToInvoice",
  description: "When and how you can get a refund for a PromptToInvoice subscription.",
};

const UPDATED = "December 6, 2026";

const h2 = "mt-10 text-xl font-semibold text-navy";
const p = "mt-3 leading-relaxed text-slate-600";
const ul = "mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-600";
const a = "font-medium text-brand hover:underline";

export default function RefundsPage() {
  const email = (
    <a href={`mailto:${CONTACT_EMAIL}`} className={a}>
      {CONTACT_EMAIL}
    </a>
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <h1 className="text-3xl font-bold text-navy">Refund Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {UPDATED}</p>

        <p className={p}>
          We want you to be happy with PromptToInvoice. You can try the Starter plan for free before you pay,
          and if a paid plan isn’t right for you, this policy explains how to get your money back.
        </p>

        <h2 className={h2}>14-day money-back guarantee</h2>
        <p className={p}>
          If you are not satisfied with a paid plan, you can request a full refund within 14 days of your
          first payment for that plan. You don’t need to give a reason. After a refund, your account moves
          back to the free Starter plan; your invoices and business profiles are kept.
        </p>

        <h2 className={h2}>Renewals and plan changes</h2>
        <ul className={ul}>
          <li>
            Subscriptions renew monthly until you cancel. You can request a refund for a renewal payment
            within 14 days of that payment if you have not used the paid features since it was charged.
          </li>
          <li>
            When you upgrade, you are charged the prorated difference right away. When you downgrade, the
            unused part of your current plan is credited toward future payments.
          </li>
          <li>
            You can cancel at any time from <span className="font-medium text-navy">Account → Manage billing</span>.
            You keep paid features until the end of the period you paid for, and you won’t be charged again.
          </li>
        </ul>

        <h2 className={h2}>How to request a refund</h2>
        <p className={p}>
          Our order process is conducted by our online reseller Paddle.com, which is the merchant of record
          for all our orders and processes refunds. To request one, either:
        </p>
        <ul className={ul}>
          <li>email us at {email} with the email address you used to subscribe, or</li>
          <li>
            use the link in your payment receipt, or visit{" "}
            <a href="https://paddle.net" className={a} target="_blank" rel="noreferrer">
              paddle.net
            </a>{" "}
            to find your order and contact Paddle directly.
          </li>
        </ul>
        <p className={p}>
          Approved refunds go back to your original payment method, usually within 5–10 business days,
          depending on your bank.
        </p>

        <h2 className={h2}>When we may decline a refund</h2>
        <p className={p}>
          We may decline requests that show signs of fraud or abuse, such as repeated refund requests across
          accounts, or accounts suspended for breaking our{" "}
          <Link href="/terms" className={a}>
            Terms of Service
          </Link>
          . This does not affect any rights you have under consumer protection laws where you live.
        </p>

        <h2 className={h2}>Contact</h2>
        <p className={p}>Questions about billing or refunds: {email}</p>

        <p className="mt-10 border-t border-slate-100 pt-6 text-sm">
          <Link href="/" className="text-slate-500 hover:text-navy">
            ← Back to PromptToInvoice
          </Link>
        </p>
      </article>
    </main>
  );
}
