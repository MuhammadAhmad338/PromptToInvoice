import Link from "next/link";
import { CONTACT_EMAIL, PAID_PLAN_IDS, PLANS, type PaidPlanId } from "@/lib/plans";

const problems = [
  "Time lost on formatting, calculations, and repetitive data entry instead of billable work.",
  "Inconsistent, unprofessional-looking invoices that delay payment and damage credibility.",
  "Errors in tax handling, currency, and totals that create disputes.",
  "Fragmented tools, with no unified view of who owes what.",
];

const pillars = [
  {
    title: "Intelligent Generation",
    body: "Describe work the way you naturally think about it, not the way a form dictates. Generative AI drafts the line items, taxes, currency and terms.",
  },
  {
    title: "Complete Invoice Lifecycle",
    body: "Create, edit, track and organize invoices, with reusable business profiles so branding, tax details and client info are never re-entered.",
  },
  {
    title: "Business Visibility",
    body: "A dashboard gives you an at-a-glance view of billing activity, turning invoices into a source of insight instead of a paper trail.",
  },
];

const values = [
  ["Speed", "A polished invoice from a plain-language description in seconds, not minutes."],
  ["Simplicity", "No accounting expertise or complex setup required to get started."],
  ["Professionalism", "Consistent, branded invoices that build client trust and support faster payment."],
  ["Accuracy", "Totals, taxes and discounts calculated exactly, every time."],
  ["Accessibility", "Cloud-based and available from any device, with secure account-based access."],
  ["International", "Native USD and EUR support built for cross-border US and European business."],
];


export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 h-[32rem] bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),transparent_65%)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-28">
          <div>
            <p className="mb-4 inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand">
              AI invoicing for freelancers &amp; small businesses
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
              Describe the work.
              <br />
              <span className="text-brand">Get the invoice.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg font-medium leading-8 text-slate-700">
              Skip the rigid forms and spreadsheet templates. Tell PromptToInvoice what you did, and
              AI drafts a complete invoice with line items, taxes, currency and terms in seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup?next=%2Fcreate"
                className="rounded-full bg-brand px-6 py-3 font-medium text-white shadow-sm shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-brand-dark"
              >
                Create your first invoice
              </Link>
              <Link
                href="#how"
                className="rounded-full border border-slate-200 px-6 py-3 font-medium text-navy hover:bg-slate-50"
              >
                See how it works
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Free forever plan · 5 AI invoices a month · No credit card needed
            </p>
          </div>

          {/* Demo card */}
          <div className="relative">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-xl shadow-brand/5">
              <div className="rounded-xl bg-white p-4 text-sm text-slate-700 ring-1 ring-slate-200">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                  You type
                </span>
                “10 hours of consulting for Acme Corp at $120/hour, due in 30 days”
              </div>
              <div className="my-3 text-center text-brand">↓</div>
              <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs text-slate-400">Bill to</div>
                    <div className="font-semibold text-navy">Acme Corp</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Due</div>
                    <div className="font-medium text-navy">in 30 days</div>
                  </div>
                </div>
                <div className="flex justify-between py-3 text-sm text-slate-700">
                  <span>Consulting services · 10 × $120.00</span>
                  <span>$1,200.00</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 font-semibold text-navy">
                  <span>Total</span>
                  <span>$1,200.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
          {[
            ["2", "Core markets: US & Europe"],
            ["USD / EUR", "Native currency support"],
            ["Seconds", "From prompt to invoice"],
            ["SaaS", "Simple monthly plans"],
          ].map(([big, small]) => (
            <div key={small} className="bg-brand-soft/60 px-4 py-5 text-center">
              <div className="text-2xl font-bold text-brand">{big}</div>
              <div className="mt-1 text-xs text-slate-600">{small}</div>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl text-navy">The problem we solve</h2>
            <p className="mt-4 text-lg italic text-slate-600">
              Billing is one of the most repetitive, error-prone tasks in running a small business,
              and existing tools weren’t built to make it effortless.
            </p>
            <p className="mt-4 text-slate-600">
              Existing invoicing software still requires manual form-filling. None of it lets you
              simply describe what you did and receive a finished invoice. That’s the gap we close.
            </p>
          </div>
          <ul className="space-y-3">
            {problems.map((p) => (
              <li key={p} className="flex gap-3 rounded-xl bg-white p-4 text-slate-700 ring-1 ring-slate-200">
                <span className="mt-0.5 text-red-400">✕</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Solution */}
      <section id="how" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl text-navy">Our solution</h2>
          <p className="mt-4 max-w-3xl text-slate-600">
            A conversational AI engine paired with a purpose-built invoicing workflow, organized
            around three pillars:
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pillars.map((p, i) => (
              <div key={p.title} className="rounded-2xl border border-slate-200 p-6">
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-brand-soft font-bold text-brand">
                  {i + 1}
                </div>
                <h3 className="text-lg font-semibold text-navy">{p.title}</h3>
                <p className="mt-2 text-slate-600">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value proposition */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 className="text-2xl font-bold sm:text-3xl text-navy">Why PromptToInvoice</h2>
        <p className="mt-4 max-w-3xl text-slate-600">
          Spreadsheets are too manual and full accounting suites are too complex. We sit deliberately
          in between: powerful enough to look professional, simple enough to use in minutes.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {values.map(([title, body]) => (
            <div key={title} className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
              <h3 className="font-semibold text-brand">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold sm:text-3xl text-navy">Simple, predictable pricing</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">
            Start free. Upgrade when your business grows.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col rounded-2xl p-6 ${
                  plan.featured
                    ? "bg-navy text-white shadow-xl ring-2 ring-brand"
                    : "border border-slate-200 bg-white"
                }`}
              >
                <h3 className={`font-semibold ${plan.featured ? "text-white" : "text-navy"}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm ${plan.featured ? "text-slate-300" : "text-slate-500"}`}>
                  {plan.who}
                </p>
                <div className="my-6">
                  <span className="text-4xl font-bold">{plan.priceLabel}</span>
                  {plan.amount !== null && (
                    <span className={plan.featured ? "text-slate-300" : "text-slate-500"}> /month</span>
                  )}
                </div>
                <ul className="flex-1 space-y-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="text-brand">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <PlanButton planId={plan.id} featured={plan.featured} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="rounded-3xl bg-navy px-6 py-12 text-center sm:px-8 sm:py-14 text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">Getting paid should never be the hard part.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-300">
            Turn a routine administrative task into a fast, professional part of your day.
          </p>
          <Link
            href="/signup?next=%2Fcreate"
            className="mt-8 inline-block rounded-full bg-brand px-6 py-3 font-medium hover:bg-brand-dark"
          >
            Try it now, free
          </Link>
        </div>
      </section>
    </main>
  );
}

function PlanButton({ planId, featured }: { planId: string; featured?: boolean }) {
  const cls = `mt-6 w-full rounded-full px-4 py-2 text-center text-sm font-medium ${
    featured
      ? "bg-brand text-white hover:bg-brand-dark"
      : "border border-slate-200 text-navy hover:bg-slate-50"
  }`;

  if (PAID_PLAN_IDS.includes(planId as PaidPlanId)) {
    return (
      <form action="/api/checkout" method="post" className="mt-6">
        <input type="hidden" name="plan" value={planId} />
        <button type="submit" className={cls.replace("mt-6 ", "")}>
          Subscribe
        </button>
      </form>
    );
  }
  if (planId === "enterprise") {
    return (
      <a href={`mailto:${CONTACT_EMAIL}?subject=PromptToInvoice%20Enterprise`} className={cls}>
        Contact us
      </a>
    );
  }
  return (
    <Link href="/signup?next=%2Fcreate" className={cls}>
      Get started free
    </Link>
  );
}
