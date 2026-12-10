import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { Callout, H2, Lead, TryIt } from "@/components/blog/Prose";

export const meta: PostMeta = {
  slug: "how-to-get-paid-faster",
  title: "11 Ways to Get Clients to Pay Your Invoices Faster",
  description:
    "Practical, proven ways freelancers and small businesses can get invoices paid faster, from clearer invoices to deposits and smarter follow-ups.",
  published: "2026-12-10",
  category: "Getting paid",
  keywords: [
    "how to get paid faster",
    "get clients to pay invoices",
    "late payments freelancer",
    "invoice paid on time",
    "improve cash flow small business",
  ],
  readingMinutes: 6,
  toc: ["Before the work starts", "When you send the invoice", "After you send it", "The bottom line"],
};

export default function Content() {
  return (
    <>
      <Lead>
        Late payments are one of the biggest headaches of running a small business. The good news: most delays
        aren’t malicious. They come from friction, unclear invoices and forgotten emails. Remove the friction
        and you’ll get paid faster. Here are 11 ways to do it.
      </Lead>

      <H2>Before the work starts</H2>
      <h3>1. Agree on payment terms in writing</h3>
      <p>
        Put the payment schedule, due dates, accepted methods and late-fee policy in your contract or proposal.
        When the invoice arrives, nothing in it should be a surprise. Not sure what to choose? See{" "}
        <Link href="/blog/invoice-payment-terms">payment terms explained</Link>.
      </p>
      <h3>2. Ask for a deposit</h3>
      <p>
        A 25–50% upfront deposit protects you from non-payment, filters out unreliable clients, and gets cash
        in the door before you’ve spent hours on the project.
      </p>
      <h3>3. Use milestone billing for bigger projects</h3>
      <p>
        Instead of one large invoice at the end, bill at agreed stages. Smaller invoices get approved faster,
        and you’re never owed months of work at once.
      </p>
      <h3>4. Find out who pays the invoices</h3>
      <p>
        Your contact may not be the person who pays. Ask for the accounts-payable email, any PO number they
        need, and how their approval process works, before you send the first invoice.
      </p>

      <H2>When you send the invoice</H2>
      <h3>5. Invoice immediately</h3>
      <p>
        Every day you wait to invoice is a day added to your payment time. Send the invoice the day the work or
        milestone is delivered.
      </p>
      <h3>6. Make the invoice impossible to misunderstand</h3>
      <p>
        Itemize the work with specific descriptions, show the math, state the currency, and put an exact due
        date near the total. Our guide on{" "}
        <Link href="/blog/how-to-write-an-invoice">how to write an invoice</Link> walks through every detail.
      </p>
      <h3>7. Use short, specific payment terms</h3>
      <p>
        “Due 25 December 2026” works better than “Net 30”. Shorter terms such as Net 7 or Net 15 are reasonable
        for most small clients.
      </p>
      <h3>8. Make paying easy</h3>
      <p>
        Offer the payment methods your clients prefer, such as bank transfer, card or a payment link, and put
        the details right on the invoice. Every extra step is another chance to put it off.
      </p>

      <TryIt />

      <H2>After you send it</H2>
      <h3>9. Track every invoice’s status</h3>
      <p>
        You can’t chase what you can’t see. Keep a simple record of each invoice (sent, paid, overdue) so you
        know exactly who to follow up with and when.
      </p>
      <h3>10. Follow up on a schedule</h3>
      <p>
        A polite reminder a few days before the due date, another on the day, and firmer follow-ups after that
        will resolve most late payments. Here are{" "}
        <Link href="/blog/payment-reminder-email-templates">5 ready-to-use reminder email templates</Link>.
      </p>
      <h3>11. Consider incentives and consequences</h3>
      <p>
        An early-payment discount (for example 2% if paid within 10 days) rewards prompt payers. A late fee
        agreed in your contract gives everyone else a reason not to wait. Use whichever fits your clients.
      </p>
      <Callout title="Pause work on long-overdue accounts">
        If a client is significantly overdue, it’s reasonable, and usually covered in your contract, to pause
        further work until the balance is settled. Say so politely and in writing.
      </Callout>

      <H2>The bottom line</H2>
      <p>
        Getting paid faster comes down to three things: clear agreements up front, clear invoices sent promptly,
        and consistent follow-up. Build those into your routine and late payments become the exception, not the
        rule.
      </p>
    </>
  );
}
