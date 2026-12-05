import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Terms of Service — PromptToInvoice",
  description: "The terms that apply when you use PromptToInvoice.",
};

const UPDATED = "December 6, 2026";

const h2 = "mt-10 text-xl font-semibold text-navy";
const p = "mt-3 leading-relaxed text-slate-600";
const ul = "mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-600";
const a = "font-medium text-brand hover:underline";

export default function TermsPage() {
  const email = (
    <a href={`mailto:${CONTACT_EMAIL}`} className={a}>
      {CONTACT_EMAIL}
    </a>
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <h1 className="text-3xl font-bold text-navy">Terms of Service</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {UPDATED}</p>

        <p className={p}>
          These Terms of Service (“Terms”) govern your use of PromptToInvoice (“we”, “us”, the “Service”), an
          online tool that turns plain-language descriptions of work into invoices. By creating an account or
          using the Service, you agree to these Terms and to our{" "}
          <Link href="/privacy" className={a}>
            Privacy Policy
          </Link>
          . If you use the Service on behalf of a business, you agree to these Terms for that business.
        </p>

        <h2 className={h2}>1. Your account</h2>
        <ul className={ul}>
          <li>You must be at least 16 years old and able to form a binding contract to use the Service.</li>
          <li>Give accurate information when you sign up, and keep it up to date.</li>
          <li>
            Keep your password secure. You are responsible for activity under your account. Tell us right away
            at {email} if you suspect unauthorized access.
          </li>
        </ul>

        <h2 className={h2}>2. Plans, billing and cancellation</h2>
        <ul className={ul}>
          <li>
            The Starter plan is free and includes a limited number of AI-generated invoices each month. Paid
            plans and their prices are shown on our pricing page.
          </li>
          <li>
            Our order process is conducted by our online reseller Paddle.com. Paddle.com is the merchant of
            record for all our orders, handles billing, sales tax and VAT, and provides customer service
            inquiries and handles returns. Paddle’s{" "}
            <a href="https://www.paddle.com/legal/checkout-buyer-terms" className={a} target="_blank" rel="noreferrer">
              buyer terms
            </a>{" "}
            also apply to your purchase.
          </li>
          <li>
            Paid plans are billed monthly in advance and renew automatically until you cancel. You authorize
            Paddle to charge your payment method each billing period.
          </li>
          <li>
            You can cancel any time from <span className="font-medium text-navy">Account → Manage billing</span>.
            Cancellation takes effect at the end of the current billing period, and you keep paid features
            until then.
          </li>
          <li>
            When you upgrade, you are charged the prorated difference right away; when you downgrade, the
            unused part of your plan is credited toward future payments.
          </li>
          <li>
            Refunds are covered by our{" "}
            <Link href="/refunds" className={a}>
              Refund Policy
            </Link>
            , including a 14-day money-back guarantee on your first payment.
          </li>
          <li>
            We may change prices or plan features. We will give you notice before a price change affects your
            subscription, and you can cancel before it takes effect.
          </li>
          <li>
            On a Business plan, the plan owner manages billing and team seats and can remove teammates at any
            time.
          </li>
        </ul>

        <h2 className={h2}>3. AI-generated content: please review your invoices</h2>
        <p className={p}>
          The Service uses artificial intelligence to draft invoices from your descriptions. AI can make
          mistakes: it may misread amounts, dates, currencies, quantities or tax rates. You are responsible for
          reviewing and correcting every invoice before you send it. PromptToInvoice is not an accounting, tax
          or legal service, and nothing it produces is professional advice. Check with a qualified advisor
          about the tax and invoicing rules that apply to you.
        </p>

        <h2 className={h2}>4. Your content</h2>
        <p className={p}>
          You keep all rights to the content you put into the Service, including business details, client
          information, descriptions and invoices (“Your Content”). You give us a limited license to store,
          process and display Your Content only as needed to provide the Service to you, including sending
          work descriptions to our AI provider to draft invoices. You confirm that you have the right to use
          Your Content, including any client information you enter, and that your use complies with
          applicable privacy laws.
        </p>

        <h2 className={h2}>5. Acceptable use</h2>
        <p className={p}>You agree not to:</p>
        <ul className={ul}>
          <li>Create fraudulent, deceptive or fake invoices, or use the Service for any unlawful purpose.</li>
          <li>Upload content you have no right to use, or content that is harmful or infringes others’ rights.</li>
          <li>
            Interfere with or disrupt the Service, try to access other users’ data, or probe, scan or attack
            our systems.
          </li>
          <li>
            Get around plan limits, share accounts to avoid paying for seats, or resell the Service without our
            written permission.
          </li>
          <li>Scrape, copy or reverse engineer the Service, except where the law allows it.</li>
        </ul>

        <h2 className={h2}>6. Third-party services</h2>
        <p className={p}>
          The Service relies on third parties, including Paddle for payments, Google for sign-in and AI, and
          our hosting and database providers. Your use of those services may also be subject to their terms.
          We are not responsible for third-party services we do not control.
        </p>

        <h2 className={h2}>7. Our service</h2>
        <p className={p}>
          PromptToInvoice, including its software, design and branding, belongs to us and is protected by
          intellectual property laws. These Terms do not give you any rights to it beyond using the Service as
          offered. We may improve, change or discontinue features. We aim for the Service to be reliable, but
          we do not promise it will always be available or error-free. Keep your own copies of invoices you
          need for your records.
        </p>

        <h2 className={h2}>8. Suspension and termination</h2>
        <p className={p}>
          You can stop using the Service at any time and ask us to delete your account by emailing {email}. We
          may suspend or close accounts that break these Terms, put the Service or other users at risk, or
          remain unpaid. When an account is closed, your right to use the Service ends, and we delete your
          data as described in our Privacy Policy.
        </p>

        <h2 className={h2}>9. Disclaimers</h2>
        <p className={p}>
          To the fullest extent permitted by law, the Service is provided “as is” and “as available”, without
          warranties of any kind, express or implied, including warranties of merchantability, fitness for a
          particular purpose, accuracy and non-infringement.
        </p>

        <h2 className={h2}>10. Limitation of liability</h2>
        <p className={p}>
          To the fullest extent permitted by law, we are not liable for any indirect, incidental, special,
          consequential or punitive damages, or for lost profits, revenue, data or business opportunities,
          arising from your use of the Service, including errors in AI-generated invoices. Our total liability
          for any claim relating to the Service is limited to the amount you paid us in the 12 months before
          the claim, or USD 100 if you have not paid us. Some jurisdictions do not allow these limits, so they
          may not apply to you. Nothing in these Terms limits rights you have under consumer protection laws
          that cannot be waived.
        </p>

        <h2 className={h2}>11. Indemnity</h2>
        <p className={p}>
          You agree to defend and indemnify us against claims, losses and costs arising from Your Content,
          invoices you send, or your breach of these Terms or of the law.
        </p>

        <h2 className={h2}>12. Changes to these Terms</h2>
        <p className={p}>
          We may update these Terms. We will change the “Last updated” date and, for significant changes,
          notify you by email or in the app before they take effect. If you keep using the Service after the
          changes take effect, you accept the updated Terms.
        </p>

        <h2 className={h2}>13. General</h2>
        <p className={p}>
          These Terms, together with our Privacy Policy, are the entire agreement between you and us about the
          Service. If any part of these Terms cannot be enforced, the rest remains in effect. Our failure to
          enforce a right is not a waiver of it. You may not transfer these Terms without our consent; we may
          transfer them as part of a merger, acquisition or sale of assets.
        </p>

        <h2 className={h2}>14. Contact</h2>
        <p className={p}>Questions about these Terms: {email}</p>

        <p className="mt-10 border-t border-slate-100 pt-6 text-sm">
          <Link href="/" className="text-slate-500 hover:text-navy">
            ← Back to PromptToInvoice
          </Link>
        </p>
      </article>
    </main>
  );
}
