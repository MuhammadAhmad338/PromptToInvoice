import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { Callout, ExampleInvoice, H2, Lead, TryIt } from "@/components/blog/Prose";

export const meta: PostMeta = {
  slug: "how-to-write-an-invoice",
  title: "How to Write an Invoice as a Freelancer (Step-by-Step, With Example)",
  description:
    "Learn exactly what to put on a freelance invoice, step by step: details to include, how to number it, payment terms, and a complete example.",
  published: "2026-12-10",
  category: "Invoicing basics",
  keywords: [
    "how to write an invoice",
    "freelance invoice",
    "what to include on an invoice",
    "invoice example",
    "how to make an invoice",
  ],
  readingMinutes: 7,
  toc: [
    "What an invoice is (and why it matters)",
    "What to include on an invoice",
    "How to write an invoice in 7 steps",
    "A complete invoice example",
    "Common invoicing mistakes to avoid",
    "Frequently asked questions",
  ],
};

export default function Content() {
  return (
    <>
      <Lead>
        An invoice is the document that turns finished work into money. Get it right and clients pay quickly
        without questions; get it wrong and payment stalls while emails go back and forth. Here’s exactly what
        to include and how to write one, step by step.
      </Lead>

      <H2>What an invoice is (and why it matters)</H2>
      <p>
        An invoice is a formal request for payment that you send to a client after delivering goods or
        services. It lists what you did, what it costs, and how and when the client should pay. Beyond getting
        you paid, invoices are your business’s financial paper trail: you need them for bookkeeping, for tax
        returns, and as evidence if a payment is ever disputed.
      </p>
      <p>
        That’s why a clear, consistent invoice matters even when you’re a one-person business. It signals
        professionalism, and it removes every excuse a client might have to delay payment.
      </p>

      <H2>What to include on an invoice</H2>
      <p>Every invoice should contain these details:</p>
      <ol>
        <li>
          <strong>The word “Invoice”</strong> clearly at the top, so it isn’t mistaken for a quote or estimate.
        </li>
        <li>
          <strong>A unique invoice number</strong>, following a sequence (for example INV-2026-001, INV-2026-002).
        </li>
        <li>
          <strong>Issue date</strong>: the date you send the invoice.
        </li>
        <li>
          <strong>Due date</strong> or payment terms, such as “Net 30” or a specific date.
        </li>
        <li>
          <strong>Your details</strong>: name or business name, address, email, and any tax or business
          registration number you’re required to show.
        </li>
        <li>
          <strong>Your client’s details</strong>: company name, contact person, and billing address.
        </li>
        <li>
          <strong>Itemized line items</strong>: a description of each service or product, quantity (hours, units
          or a flat “1”), rate, and line total.
        </li>
        <li>
          <strong>Subtotal, taxes and discounts</strong>, each shown separately.
        </li>
        <li>
          <strong>Total amount due</strong>, with the currency clearly stated (USD, EUR and so on).
        </li>
        <li>
          <strong>Payment instructions</strong>: bank transfer details, a payment link, or the methods you accept.
        </li>
        <li>
          <strong>Notes or terms</strong> (optional): late-payment terms, a project reference or PO number, or a
          short thank-you.
        </li>
      </ol>
      <Callout title="Selling in the EU?" tone="note">
        VAT-registered businesses in the EU must include additional details, such as VAT numbers and the VAT
        rate and amount. See our guide to{" "}
        <Link href="/blog/eu-vat-invoice-requirements">EU VAT invoice requirements</Link>.
      </Callout>

      <H2>How to write an invoice in 7 steps</H2>
      <h3>1. Start with a professional header</h3>
      <p>
        Put your business name (and logo, if you have one) at the top, along with the word “Invoice”. If you
        reuse the same layout every time, clients learn to recognize your invoices immediately.
      </p>
      <h3>2. Add your details and your client’s</h3>
      <p>
        Include your contact information and the client’s full billing details. For companies, ask who should
        receive invoices: sending it to your day-to-day contact instead of accounts payable is one of the most
        common reasons payments are late.
      </p>
      <h3>3. Assign an invoice number and dates</h3>
      <p>
        Use a simple sequential system and never reuse a number. Add the issue date and a clear due date. “Due
        in 30 days” is fine, but an exact date (“Due 9 January 2027”) leaves no room for interpretation.
      </p>
      <h3>4. Itemize the work</h3>
      <p>
        Break the work into line items your client will recognize from your agreement. “Website design: 3
        page templates” is far better than “Design work”. For hourly work, show hours × rate; for fixed-price
        work, use quantity 1 and the agreed price.
      </p>
      <h3>5. Calculate tax and totals</h3>
      <p>
        Show the subtotal, then add any sales tax or VAT that applies, and subtract any discounts. Double-check
        the math: an arithmetic error is an easy reason for a client to send the invoice back.
      </p>
      <h3>6. Explain how to pay</h3>
      <p>
        List exactly how the client can pay: bank details, a card payment link, or another method. The fewer
        steps it takes to pay you, the sooner you’ll get paid.
      </p>
      <h3>7. Send it promptly, and keep a copy</h3>
      <p>
        Send the invoice as soon as the work (or milestone) is delivered, ideally as a PDF. Keep a copy and
        track its status (sent, viewed, paid) so you know when to follow up.
      </p>

      <TryIt />

      <H2>A complete invoice example</H2>
      <p>Here’s what a finished freelance invoice looks like with all the essentials in place:</p>
      <ExampleInvoice
        from="Jordan Lee Design"
        to="Acme Corp, Accounts Payable"
        number="INV-2026-014"
        issued="10 Dec 2026"
        due="9 Jan 2027 (Net 30)"
        lines={[
          { desc: "Brand strategy workshop", qty: 1, rate: 900 },
          { desc: "Logo design: 3 concepts, 2 revision rounds", qty: 1, rate: 1500 },
          { desc: "Additional design hours", qty: 6, rate: 85 },
        ]}
        notes="Pay by bank transfer or card via the payment link in the email. Reference: INV-2026-014. Thank you for your business!"
      />
      <p>
        Notice that every line item is specific, the due date is an exact date, and the payment reference
        matches the invoice number, which makes it easy for the client’s accounts team to match the payment.
      </p>

      <H2>Common invoicing mistakes to avoid</H2>
      <ul>
        <li>
          <strong>Vague descriptions.</strong> “Consulting” invites questions; “Strategy consulting, 10 hours,
          November” doesn’t.
        </li>
        <li>
          <strong>No due date.</strong> Without one, your invoice goes to the bottom of the pile.
        </li>
        <li>
          <strong>Sending late.</strong> The longer you wait to invoice, the longer you wait to be paid.
        </li>
        <li>
          <strong>Missing payment details.</strong> Don’t make the client email you to ask how to pay.
        </li>
        <li>
          <strong>Inconsistent numbering.</strong> Gaps and duplicates cause confusion and bookkeeping headaches.
        </li>
        <li>
          <strong>Wrong currency.</strong> For international clients, state the currency explicitly, since “$”
          alone is ambiguous.
        </li>
      </ul>
      <p>
        Want clients to pay even faster? Read our{" "}
        <Link href="/blog/how-to-get-paid-faster">11 ways to get invoices paid faster</Link> and our guide to{" "}
        <Link href="/blog/invoice-payment-terms">invoice payment terms</Link>.
      </p>

      <H2>Frequently asked questions</H2>
      <h3>Can I write an invoice without a registered business?</h3>
      <p>
        In many countries, including the US, sole proprietors and freelancers can invoice under their own
        name. Registration and tax-number rules vary by country and state, so check your local requirements.
      </p>
      <h3>Should I send invoices as PDFs?</h3>
      <p>
        Yes. A PDF looks the same on every device, can’t be edited by accident, and is what most accounts teams
        expect.
      </p>
      <h3>When should I send an invoice?</h3>
      <p>
        As soon as the work is delivered, or at each agreed milestone for longer projects. For ongoing work, a
        consistent schedule (for example the 1st of each month) works well.
      </p>
    </>
  );
}
