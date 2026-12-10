import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { Callout, H2, Lead, TryIt } from "@/components/blog/Prose";

export const meta: PostMeta = {
  slug: "invoice-vs-receipt",
  title: "Invoice vs. Receipt vs. Quote vs. Estimate: What’s the Difference?",
  description:
    "Invoice, receipt, quote, estimate, bill, pro forma: what each document is for, when to send it, and what it must include.",
  published: "2026-12-10",
  category: "Invoicing basics",
  keywords: [
    "invoice vs receipt",
    "difference between invoice and receipt",
    "quote vs estimate",
    "pro forma invoice",
    "invoice vs bill",
  ],
  readingMinutes: 5,
  toc: ["The short answer", "Side-by-side comparison", "Each document explained", "Which one do you need?"],
};

const rows: [string, string, string][] = [
  ["Estimate", "Before the work", "An approximate price; can change"],
  ["Quote", "Before the work", "A fixed price offer, usually valid for a set period"],
  ["Pro forma invoice", "Before delivery", "A preliminary invoice showing expected charges; not a demand for payment"],
  ["Invoice", "After delivery", "A formal request for payment"],
  ["Bill", "After delivery", "The same document as an invoice, seen from the customer’s side"],
  ["Receipt", "After payment", "Proof that payment was received"],
];

export default function Content() {
  return (
    <>
      <Lead>
        Quotes, estimates, invoices, receipts: they look similar, but each plays a different role in getting
        paid. Mixing them up can confuse clients and complicate your bookkeeping. Here’s a clear breakdown.
      </Lead>

      <H2>The short answer</H2>
      <p>
        An <strong>invoice</strong> asks for payment. A <strong>receipt</strong> confirms payment was made. A{" "}
        <strong>quote</strong> or <strong>estimate</strong> comes before the work and tells the client what it
        will cost.
      </p>

      <H2>Side-by-side comparison</H2>
      <div className="not-prose my-6 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Document</th>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Purpose</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map(([d, w, p]) => (
              <tr key={d}>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy">{d}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{w}</td>
                <td className="px-4 py-3 text-slate-600">{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2>Each document explained</H2>
      <h3>Estimate</h3>
      <p>
        An estimate gives the client a ballpark figure for a job whose exact scope isn’t known yet. It’s
        non-binding: the final price can be higher or lower. Say so clearly, and agree on how changes will be
        handled.
      </p>
      <h3>Quote</h3>
      <p>
        A quote (or quotation) is a fixed-price offer for a defined scope. Once the client accepts it, you’re
        generally expected to honor that price. Include an expiry date, such as “valid for 30 days”.
      </p>
      <h3>Pro forma invoice</h3>
      <p>
        A pro forma invoice is a preliminary bill sent before delivery, common in international trade and when
        a client needs paperwork to approve a purchase or arrange payment in advance. It is not a demand for
        payment and usually isn’t recorded as revenue.
      </p>
      <h3>Invoice</h3>
      <p>
        An invoice is the formal request for payment after you’ve delivered the work or goods. It lists what was
        provided, the amount owed, and when and how to pay. It’s also a key record for your accounts and taxes.
        Here’s <Link href="/blog/how-to-write-an-invoice">how to write one step by step</Link>.
      </p>
      <h3>Bill</h3>
      <p>
        “Bill” and “invoice” describe the same document. Businesses tend to say they <em>send invoices</em> and{" "}
        <em>pay bills</em>, but the content is identical.
      </p>
      <h3>Receipt</h3>
      <p>
        A receipt is proof of payment. It shows what was paid, how much, when and by what method. For
        freelancers, the receipt is often simply the invoice marked “Paid” with the payment date, or a
        confirmation from your payment provider.
      </p>

      <TryIt />

      <H2>Which one do you need?</H2>
      <ul>
        <li>
          <strong>Client asking “how much will it cost?”</strong> Send an estimate (scope unclear) or a quote
          (scope defined).
        </li>
        <li>
          <strong>Client needs paperwork before paying upfront?</strong> Send a pro forma invoice.
        </li>
        <li>
          <strong>Work delivered?</strong> Send an invoice.
        </li>
        <li>
          <strong>Payment received?</strong> Provide a receipt or mark the invoice as paid.
        </li>
      </ul>
      <Callout title="Keep everything" tone="note">
        Keep copies of invoices and receipts: tax authorities typically require businesses to retain financial
        records for several years. The exact period depends on your country.
      </Callout>
    </>
  );
}
