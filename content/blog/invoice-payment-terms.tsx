import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { Callout, H2, Lead, TryIt } from "@/components/blog/Prose";

export const meta: PostMeta = {
  slug: "invoice-payment-terms",
  title: "Invoice Payment Terms Explained: Net 30, Net 15, Due on Receipt and More",
  description:
    "What do Net 30, 2/10 Net 30 and Due on Receipt mean? A plain-English guide to invoice payment terms and how to choose the right ones.",
  published: "2026-12-10",
  category: "Getting paid",
  keywords: [
    "net 30 meaning",
    "invoice payment terms",
    "due on receipt",
    "2/10 net 30",
    "payment terms for freelancers",
  ],
  readingMinutes: 6,
  toc: [
    "What are payment terms?",
    "Common payment terms and what they mean",
    "How to choose the right payment terms",
    "Late fees and interest",
    "How to write payment terms on an invoice",
  ],
};

const terms: [string, string][] = [
  ["Due on receipt", "Payment is expected as soon as the client receives the invoice."],
  ["Net 7 / Net 15", "Payment is due 7 or 15 days after the invoice date."],
  ["Net 30", "Payment is due 30 days after the invoice date. The most common B2B term."],
  ["Net 60 / Net 90", "Payment is due 60 or 90 days after the invoice date. Common with large companies."],
  ["EOM (End of Month)", "Payment is due at the end of the month in which the invoice is issued."],
  ["Net 30 EOM", "Payment is due 30 days after the end of the month the invoice was issued."],
  ["2/10 Net 30", "The client gets a 2% discount if they pay within 10 days; otherwise the full amount is due in 30."],
  ["CIA / PIA", "Cash (or Payment) in Advance: the client pays before work starts."],
  ["Upfront deposit", "A percentage (often 25–50%) is paid before work begins, the rest on delivery."],
  ["Milestone payments", "Payment is split across agreed project stages."],
];

export default function Content() {
  return (
    <>
      <Lead>
        “Net 30” might be the most common phrase on invoices, and one of the most misunderstood. Payment terms
        decide when your money arrives, so it pays to choose them deliberately. Here’s what each common term
        means and how to pick the right one.
      </Lead>

      <H2>What are payment terms?</H2>
      <p>
        Payment terms are the conditions under which a client agrees to pay you: how long they have, which
        methods they can use, and what happens if they’re late. Ideally you agree on them in your contract or
        proposal <em>before</em> starting the work, then repeat them on every invoice.
      </p>

      <H2>Common payment terms and what they mean</H2>
      <div className="not-prose my-6 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Term</th>
              <th className="px-4 py-3 font-medium">What it means</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {terms.map(([t, d]) => (
              <tr key={t}>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy">{t}</td>
                <td className="px-4 py-3 text-slate-600">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout title="Net 30 counts from the invoice date">
        Unless you specify otherwise, “Net 30” means 30 calendar days from the invoice date, not from when the
        client opens it. Stating the exact due date next to the term (“Net 30, due 9 January 2027”) removes all
        doubt.
      </Callout>

      <H2>How to choose the right payment terms</H2>
      <p>Shorter terms mean faster cash flow, but they have to be realistic for your client. Consider:</p>
      <ul>
        <li>
          <strong>Your cash flow.</strong> As a freelancer, waiting 60 days for a large invoice can hurt. Net 7 or
          Net 15 is perfectly reasonable for small businesses and individuals.
        </li>
        <li>
          <strong>Your client’s processes.</strong> Large companies often run fixed payment cycles (Net 30, 45 or
          60). Ask early, and price longer terms into your quote if you must accept them.
        </li>
        <li>
          <strong>Project size and risk.</strong> For big or new-client projects, ask for an upfront deposit or
          milestone payments rather than one large invoice at the end.
        </li>
        <li>
          <strong>Industry norms.</strong> Net 30 is standard in many B2B industries; creative and consulting
          freelancers commonly use deposits plus Net 14 or Net 15.
        </li>
      </ul>
      <p>
        Early-payment discounts like <strong>2/10 Net 30</strong> can speed things up, but remember that a 2%
        discount comes straight out of your margin. Use them when faster cash is worth more to you than the
        discount.
      </p>

      <TryIt>
        prompt2invoice understands terms like “Net 30” or “due on receipt” in plain language and sets the due
        date for you.
      </TryIt>

      <H2>Late fees and interest</H2>
      <p>
        A late-payment clause gives clients a reason to pay on time. To be enforceable, late fees should be
        agreed in your contract before the work starts, and then stated on the invoice.
      </p>
      <ul>
        <li>
          <strong>In the United States</strong>, late fees and interest are generally a matter of contract, and
          many states cap the interest rate you can charge. A flat fee or a modest monthly percentage (for
          example 1–1.5% per month) is common; check your state’s limits.
        </li>
        <li>
          <strong>In the European Union</strong>, the Late Payment Directive (2011/7/EU) gives businesses
          statutory rights in B2B transactions: interest of at least 8 percentage points above the European
          Central Bank’s reference rate, plus a fixed €40 compensation for recovery costs. National laws
          implement the details, so check your country’s rules.
        </li>
      </ul>
      <Callout tone="warn">
        This article is general information, not legal advice. For anything you plan to enforce, check your
        local rules or speak to an accountant or lawyer.
      </Callout>

      <H2>How to write payment terms on an invoice</H2>
      <p>Keep them short, specific and visible near the total. For example:</p>
      <blockquote>
        Payment terms: Net 15. Payment due by 25 December 2026. Pay by bank transfer (details below) or card
        via the payment link. Invoices unpaid after the due date incur a late fee of 1.5% per month, as agreed
        in our contract.
      </blockquote>
      <p>
        Pair clear terms with a friendly follow-up routine and most invoices get paid on time. Our{" "}
        <Link href="/blog/payment-reminder-email-templates">payment reminder email templates</Link> cover what to
        send if they don’t.
      </p>
    </>
  );
}
