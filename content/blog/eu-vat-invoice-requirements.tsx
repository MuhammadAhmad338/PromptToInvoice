import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { Callout, ExampleInvoice, H2, Lead, TryIt } from "@/components/blog/Prose";

export const meta: PostMeta = {
  slug: "eu-vat-invoice-requirements",
  title: "EU VAT Invoice Requirements: A Checklist for Freelancers and Small Businesses",
  description:
    "What a valid VAT invoice must include in the EU, how reverse charge works for cross-border B2B services, and common mistakes to avoid.",
  published: "2026-12-10",
  category: "Tax & compliance",
  keywords: [
    "EU VAT invoice requirements",
    "VAT invoice checklist",
    "reverse charge invoice",
    "freelancer VAT EU",
    "what must a VAT invoice include",
  ],
  readingMinutes: 7,
  toc: [
    "Who needs to issue VAT invoices?",
    "What a full VAT invoice must include",
    "Invoicing B2B clients in another EU country: reverse charge",
    "Example: a reverse-charge invoice",
    "Simplified invoices",
    "Common mistakes",
  ],
};

export default function Content() {
  return (
    <>
      <Lead>
        If you’re VAT-registered in the European Union, your invoices have to meet specific legal requirements.
        Missing details can cause your client to lose their right to deduct VAT, and cause you problems in an
        audit. This checklist covers what to include.
      </Lead>
      <Callout tone="warn">
        This is a general overview based on the EU VAT Directive (2006/112/EC). Each member state implements the
        rules in its own law and may add requirements, thresholds or language rules. Always confirm with your
        national tax authority or an accountant.
      </Callout>

      <H2>Who needs to issue VAT invoices?</H2>
      <p>
        In general, VAT-registered businesses must issue a VAT invoice for supplies to other businesses, and in
        certain other cases, such as some cross-border supplies. Many countries offer a small-business scheme
        that exempts businesses below a turnover threshold from charging VAT; if you use one, your invoices
        typically need a note explaining why no VAT is charged.
      </p>

      <H2>What a full VAT invoice must include</H2>
      <p>Under Article 226 of the VAT Directive, a full VAT invoice must show:</p>
      <ol>
        <li>The date of issue</li>
        <li>A unique sequential number</li>
        <li>Your VAT identification number</li>
        <li>
          Your customer’s VAT identification number, where the customer is liable for the tax (for example under
          reverse charge) or for intra-EU supplies of goods
        </li>
        <li>Your full name and address, and your customer’s</li>
        <li>The quantity and nature of goods supplied, or the extent and nature of services</li>
        <li>The date of supply or completion, if different from the invoice date</li>
        <li>The taxable amount per VAT rate or exemption, the unit price excluding VAT, and any discounts</li>
        <li>The VAT rate applied</li>
        <li>The VAT amount payable</li>
        <li>
          Where no VAT is charged, a reference to the reason, such as an exemption, or the words “Reverse charge”
        </li>
      </ol>
      <p>
        On top of these, it’s good practice to show the total amount due and clear payment details, as on any{" "}
        <Link href="/blog/how-to-write-an-invoice">well-written invoice</Link>.
      </p>

      <H2>Invoicing B2B clients in another EU country: reverse charge</H2>
      <p>
        When you provide most services to a VAT-registered business in another EU country, the general rule is
        that the service is taxed where the customer is established, and the customer accounts for the VAT
        under the <strong>reverse charge</strong> mechanism. In practice, your invoice:
      </p>
      <ul>
        <li>Shows no VAT amount (VAT is 0 on the invoice)</li>
        <li>Includes both your VAT number and your customer’s VAT number</li>
        <li>States “Reverse charge” as the reason no VAT is charged</li>
      </ul>
      <p>
        Verify your customer’s VAT number with the European Commission’s VIES service before invoicing, and keep a
        record of the check. You’ll usually also need to report these supplies in your periodic VAT filings,
        such as an EC Sales List.
      </p>
      <Callout title="B2C is different" tone="note">
        Selling to consumers (not businesses) in other EU countries follows different place-of-supply rules,
        especially for digital services, and may require charging the customer’s local VAT, often via the
        One-Stop Shop (OSS). Check the rules for your type of service.
      </Callout>

      <H2>Example: a reverse-charge invoice</H2>
      <p>A designer in Ireland invoicing a VAT-registered agency in Germany might issue:</p>
      <ExampleInvoice
        from="Aoife Byrne Design · VAT IE1234567X"
        to="Studio Nord GmbH · VAT DE123456789"
        number="2026-031"
        issued="10 Dec 2026"
        due="24 Dec 2026"
        currency="EUR"
        lines={[
          { desc: "Brand identity design (Nov 2026)", qty: 1, rate: 2400 },
          { desc: "Social media templates", qty: 6, rate: 75 },
        ]}
        taxLabel="VAT"
        taxRate={0}
        notes="Reverse charge: VAT to be accounted for by the recipient (Art. 196, Directive 2006/112/EC). Example VAT numbers are illustrative."
      />

      <TryIt>
        prompt2invoice supports EUR and USD and calculates VAT for you. Describe the work and the client, and
        review the draft before sending.
      </TryIt>

      <H2>Simplified invoices</H2>
      <p>
        Member states may allow simplified invoices with fewer details for low-value supplies; the Directive
        lets countries set this threshold at up to €100 (or higher, with some limits) and in certain other
        cases. Simplified invoices generally can’t be used for cross-border supplies under reverse charge.
        Check whether and how your country applies them.
      </p>

      <H2>Common mistakes</H2>
      <ul>
        <li>
          <strong>Missing the customer’s VAT number</strong> on reverse-charge invoices.
        </li>
        <li>
          <strong>Charging your own country’s VAT</strong> to a business customer in another EU country when the
          reverse charge applies.
        </li>
        <li>
          <strong>Forgetting the “Reverse charge” or exemption note</strong> when no VAT is shown.
        </li>
        <li>
          <strong>Gaps or duplicates in invoice numbering.</strong>
        </li>
        <li>
          <strong>Not keeping records.</strong> Invoices must be stored for the period your country requires.
        </li>
      </ul>
      <p>
        E-invoicing rules are also changing: under the EU’s “VAT in the Digital Age” (ViDA) package, structured
        electronic invoicing and digital reporting for cross-border B2B transactions are being phased in, and
        several countries already require e-invoices domestically. Keep an eye on your national timeline.
      </p>
    </>
  );
}
