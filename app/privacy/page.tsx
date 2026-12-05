import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Privacy Policy — PromptToInvoice",
  description: "How PromptToInvoice collects, uses and protects your information.",
};

const UPDATED = "December 6, 2026";

const h2 = "mt-10 text-xl font-semibold text-navy";
const p = "mt-3 leading-relaxed text-slate-600";
const ul = "mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-600";
const strong = "font-medium text-navy";

export default function PrivacyPage() {
  const email = (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-brand hover:underline">
      {CONTACT_EMAIL}
    </a>
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <h1 className="text-3xl font-bold text-navy">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {UPDATED}</p>

        <p className={p}>
          PromptToInvoice (“we”, “us”) helps freelancers and small businesses turn a plain-language
          description of their work into an invoice. This policy explains what information we collect when
          you use PromptToInvoice, why we collect it, who we share it with, and the choices you have.
        </p>

        <h2 className={h2}>Information we collect</h2>
        <p className={p}>
          <span className={strong}>Account information.</span> When you create an account we collect your
          name and email address. If you sign up with a password, we store only a secure one-way hash of it,
          never the password itself.
        </p>
        <p className={p}>
          <span className={strong}>Google sign-in.</span> If you choose “Continue with Google”, Google shares
          your name, email address, whether your email is verified, and a Google account identifier with us.
          We request only these basic profile and email permissions. We do not access your Gmail, Google
          Drive, contacts, calendar or any other Google data.
        </p>
        <p className={p}>
          <span className={strong}>Content you create.</span> This includes your business profiles (business
          name, email, address or tax ID, logo and branding choices), the invoices you create and save, and
          the details you enter on them, such as your clients’ names, email addresses and addresses, line
          items, amounts, dates and notes.
        </p>
        <p className={p}>
          <span className={strong}>Descriptions you send to the AI.</span> When you generate an invoice, we
          process the text you type (for example “10 hours of consulting for Acme Corp at $120/hour”).
        </p>
        <p className={p}>
          <span className={strong}>Billing information.</span> If you subscribe to a paid plan, payment is
          handled by Paddle.com, our reseller and merchant of record, which collects your payment details,
          billing address and tax information under its own privacy policy. We never see or store your full
          card number. We store your Paddle customer and subscription identifiers, your plan and its status.
        </p>
        <p className={p}>
          <span className={strong}>Usage and technical information.</span> We count how many AI invoices you
          generate each month to apply plan limits. Our hosting providers process technical data such as IP
          addresses and request logs to operate and secure the service.
        </p>

        <h2 className={h2}>How we use your information</h2>
        <ul className={ul}>
          <li>To create and secure your account and keep you signed in.</li>
          <li>To generate, save, display and export your invoices and business profiles.</li>
          <li>To process subscriptions, apply plan features and limits, and manage team seats.</li>
          <li>To respond to support requests and send important service messages.</li>
          <li>To prevent abuse, such as rate-limiting sign-in attempts, and to keep the service running.</li>
        </ul>
        <p className={p}>
          We do not sell your personal information, and we do not use it for advertising.
        </p>

        <h2 className={h2}>Google user data</h2>
        <p className={p}>
          Information we receive from Google (your name, email address and Google account identifier) is used
          only to sign you in and to identify your PromptToInvoice account. We do not share it with third
          parties except the service providers listed below that help us run PromptToInvoice. We do not use it
          for advertising, and we do not use it to train AI models. Our use of information received from
          Google APIs adheres to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className="font-medium text-brand hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>

        <h2 className={h2}>Who we share information with</h2>
        <p className={p}>
          We share information only with service providers that process it on our behalf to run
          PromptToInvoice:
        </p>
        <ul className={ul}>
          <li>
            <span className={strong}>Google (Gemini API)</span>: the work descriptions you submit are sent to
            Google’s AI service to draft the invoice.
          </li>
          <li>
            <span className={strong}>Paddle</span>: our reseller and merchant of record, for checkout,
            payments, tax and subscription billing.
          </li>
          <li>
            <span className={strong}>Vercel</span>: application hosting.
          </li>
          <li>
            <span className={strong}>Neon</span>: database hosting (United States).
          </li>
          <li>
            <span className={strong}>Google</span>: sign-in, if you choose “Continue with Google”.
          </li>
        </ul>
        <p className={p}>
          If you are on a Business plan team, the plan owner can see your name and email address. We may also
          disclose information if required by law, or to protect the rights and safety of our users or the
          service.
        </p>

        <h2 className={h2}>Cookies</h2>
        <p className={p}>
          We use only essential cookies: a secure, httpOnly session cookie that keeps you signed in (valid for
          up to 30 days), and a short-lived cookie that protects the Google sign-in flow. We do not use
          advertising or third-party analytics cookies. Paddle may set its own cookies when its checkout opens.
        </p>

        <h2 className={h2}>Data retention</h2>
        <p className={p}>
          We keep your account and invoices for as long as your account exists. If you ask us to delete your
          account, we delete your profile, business profiles, invoices and usage records. Paddle keeps billing
          records as required by law.
        </p>

        <h2 className={h2}>Security</h2>
        <p className={p}>
          Data is encrypted in transit (HTTPS/TLS), passwords are hashed with bcrypt, and access to your data
          requires a signed-in session. No method of transmission or storage is completely secure, but we work
          to protect your information.
        </p>

        <h2 className={h2}>Your rights and choices</h2>
        <p className={p}>
          You can view and edit your business profiles and invoices at any time in the app. You can also ask
          us to access, correct, export or delete your personal information by emailing {email}. Depending on
          where you live (for example in the European Union, the United Kingdom or California), you may have
          additional rights, including to object to or restrict certain processing and to complain to your
          local data protection authority. We do not sell or “share” personal information as defined by
          California law.
        </p>

        <h2 className={h2}>International transfers</h2>
        <p className={p}>
          PromptToInvoice is operated with providers based in the United States. If you use it from another
          country, including the EU or UK, your information will be processed in the United States.
        </p>

        <h2 className={h2}>Children</h2>
        <p className={p}>
          PromptToInvoice is a business tool and is not intended for children under 16. We do not knowingly
          collect information from children.
        </p>

        <h2 className={h2}>Changes to this policy</h2>
        <p className={p}>
          We may update this policy from time to time. We will change the “Last updated” date above and, for
          significant changes, notify you by email or in the app.
        </p>

        <h2 className={h2}>Contact us</h2>
        <p className={p}>Questions about this policy or your data: {email}</p>

        <p className="mt-10 border-t border-slate-100 pt-6 text-sm">
          <Link href="/" className="text-slate-500 hover:text-navy">
            ← Back to PromptToInvoice
          </Link>
        </p>
      </article>
    </main>
  );
}
