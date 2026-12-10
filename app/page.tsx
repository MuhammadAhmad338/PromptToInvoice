import Link from "next/link";
import type { ReactNode } from "react";
import HeroDemo from "@/components/HeroDemo";
import Reveal from "@/components/Reveal";
import { LogoMark, Sparkle } from "@/components/Logo";
import { PostCard } from "@/components/blog/PostCard";
import { POSTS } from "@/lib/blog";
import { CONTACT_EMAIL, PAID_PLAN_IDS, PLANS, type PaidPlanId } from "@/lib/plans";

const problems = [
  "Time lost on formatting, calculations, and repetitive data entry instead of billable work.",
  "Inconsistent, unprofessional-looking invoices that delay payment and damage credibility.",
  "Errors in tax handling, currency, and totals that create disputes.",
  "Fragmented tools, with no unified view of who owes what.",
];

const steps = [
  {
    title: "Describe the work",
    body: "Type what you did in plain words: hours, rates, items, client and due date.",
    icon: "chat",
  },
  {
    title: "AI drafts the invoice",
    body: "Line items, taxes, currency and terms are filled in and totals are calculated for you.",
    icon: "sparkle",
  },
  {
    title: "Review, send & track",
    body: "Tweak anything, download or print it, then track it on your dashboard until it’s paid.",
    icon: "send",
  },
] as const;

const pillars: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "sparkle",
    title: "Intelligent Generation",
    body: "Describe work the way you naturally think about it, not the way a form dictates. Generative AI drafts the line items, taxes, currency and terms.",
  },
  {
    icon: "cycle",
    title: "Complete Invoice Lifecycle",
    body: "Create, edit, track and organize invoices, with reusable business profiles so branding, tax details and client info are never re-entered.",
  },
  {
    icon: "chart",
    title: "Business Visibility",
    body: "A dashboard gives you an at-a-glance view of billing activity, turning invoices into a source of insight instead of a paper trail.",
  },
];

const values: [string, string, IconName][] = [
  ["Speed", "A polished invoice from a plain-language description in seconds, not minutes.", "bolt"],
  ["Simplicity", "No accounting expertise or complex setup required to get started.", "feather"],
  ["Professionalism", "Consistent, branded invoices that build client trust and support faster payment.", "badge"],
  ["Accuracy", "Totals, taxes and discounts calculated exactly, every time.", "check"],
  ["Accessibility", "Cloud-based and available from any device, with secure account-based access.", "cloud"],
  ["International", "Native USD and EUR support built for cross-border US and European business.", "globe"],
];


export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 h-[36rem] bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),transparent_65%)]"
        />
        <div aria-hidden className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -left-24 bottom-10 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--color-slate-200)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] opacity-60"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-28">
          <div>
            <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand ring-1 ring-brand/10">
              <Sparkle className="h-3.5 w-3.5 text-accent" />
              AI invoicing for freelancers &amp; small businesses
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
              Describe the work.
              <br />
              <span className="bg-gradient-to-r from-brand via-indigo-500 to-accent bg-clip-text text-transparent">
                Get the invoice.
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-lg font-medium leading-8 text-slate-700">
              Skip the rigid forms and spreadsheet templates. Tell prompt2invoice what you did, and
              AI drafts a complete invoice with line items, taxes, currency and terms in seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup?next=%2Fcreate"
                className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-medium text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl hover:shadow-brand/30"
              >
                Create your first invoice
                <span aria-hidden className="transition group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="#how"
                className="rounded-full border border-slate-200 bg-white/70 px-6 py-3 font-medium text-navy transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-white"
              >
                See how it works
              </Link>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
              {["Free forever plan", "5 AI invoices a month", "No credit card needed"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Icon name="check" className="h-4 w-4 text-accent" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Live demo */}
          <HeroDemo />
        </div>

        {/* Stats */}
        <div className="relative mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
          {[
            ["2", "Core markets: US & Europe"],
            ["USD / EUR", "Native currency support"],
            ["Seconds", "From prompt to invoice"],
            ["SaaS", "Simple monthly plans"],
          ].map(([big, small]) => (
            <div key={small} className="bg-white/90 px-4 py-5 text-center transition hover:bg-brand-soft">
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
            {problems.map((p, i) => (
              <li key={p}>
                <Reveal delay={i * 90} className="flex gap-3 rounded-xl bg-white p-4 text-slate-700 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-red-100">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red-50 text-xs text-red-500">✕</span>
                  {p}
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Solution */}
      <section id="how" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">How it works</p>
            <h2 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">From a sentence to a finished invoice</h2>
          </Reveal>
          <div className="relative mt-10">
            <div aria-hidden className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-brand/20 md:block" />
            <ol className="relative grid gap-8 md:grid-cols-3">
              {steps.map((st, i) => (
                <li key={st.title}>
                  <Reveal delay={i * 120} className="group text-center">
                    <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand shadow-lg shadow-brand/10 ring-1 ring-slate-200 transition group-hover:-translate-y-1 group-hover:bg-brand group-hover:text-white">
                      <Icon name={st.icon} className="h-6 w-6" />
                      <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-bold text-white">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 font-semibold text-navy">{st.title}</h3>
                    <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">{st.body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          <h2 className="mt-20 text-2xl font-bold sm:text-3xl text-navy">Our solution</h2>
          <p className="mt-4 max-w-3xl text-slate-600">
            A conversational AI engine paired with a purpose-built invoicing workflow, organized
            around three pillars:
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 120}>
                <div className="group h-full rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10">
                  <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:scale-110 group-hover:bg-brand group-hover:text-white">
                    <Icon name={p.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-navy">{p.title}</h3>
                  <p className="mt-2 text-slate-600">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Value proposition */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 className="text-2xl font-bold sm:text-3xl text-navy">Why prompt2invoice</h2>
        <p className="mt-4 max-w-3xl text-slate-600">
          Spreadsheets are too manual and full accounting suites are too complex. We sit deliberately
          in between: powerful enough to look professional, simple enough to use in minutes.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {values.map(([title, body, icon], i) => (
            <Reveal key={title} delay={(i % 3) * 100}>
              <div className="group flex h-full gap-4 rounded-xl bg-white p-5 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand/20">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-white">
                  <Icon name={icon} className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-navy">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{body}</p>
                </div>
              </div>
            </Reveal>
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
            {PLANS.map((plan, i) => (
              <Reveal key={plan.name} delay={i * 100}>
              <div
                className={`relative flex h-full flex-col rounded-2xl p-6 transition duration-300 hover:-translate-y-1 ${
                  plan.featured
                    ? "bg-navy text-white shadow-xl shadow-brand/20 ring-2 ring-brand hover:shadow-2xl"
                    : "border border-slate-200 bg-white hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10"
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white shadow">
                    <Sparkle className="h-3 w-3" /> Most popular
                  </span>
                )}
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
                      <Icon name="check" className={`mt-0.5 h-4 w-4 shrink-0 ${plan.featured ? "text-accent" : "text-brand"}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <PlanButton planId={plan.id} featured={plan.featured} />
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* From the blog */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">From the blog</p>
            <h2 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">Guides to invoicing and getting paid</h2>
          </div>
          <Link href="/blog" className="text-sm font-medium text-brand hover:underline">
            All articles →
          </Link>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={i * 100}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-12 text-center text-white sm:px-8 sm:py-14">
          <div aria-hidden className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-brand/40 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
          <div className="animate-float relative mx-auto mb-6 grid h-20 w-20 place-items-center rounded-2xl bg-white shadow-xl">
            <LogoMark className="h-12 w-auto" animated />
          </div>
          <h2 className="relative text-2xl font-bold sm:text-3xl">Getting paid should never be the hard part.</h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-slate-300">
            Turn a routine administrative task into a fast, professional part of your day.
          </p>
          <Link
            href="/signup?next=%2Fcreate"
            className="group relative mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-medium shadow-lg shadow-brand/40 transition hover:-translate-y-0.5 hover:bg-brand-dark"
          >
            Try it now, free
            <span aria-hidden className="transition group-hover:translate-x-1">→</span>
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
      <a href={`mailto:${CONTACT_EMAIL}?subject=prompt2invoice%20Enterprise`} className={cls}>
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

type IconName =
  | "chat" | "sparkle" | "send" | "cycle" | "chart"
  | "bolt" | "feather" | "badge" | "check" | "cloud" | "globe";

/** Line icons (24×24, stroke = currentColor). */
function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12zM8.5 10.5h7M8.5 14h4.5" />,
    sparkle: (
      <>
        <path d="M11 3q1 6.2 7 8-6 1.8-7 8-1-6.2-7-8 6-1.8 7-8z" />
        <path d="M19 3v4M17 5h4" />
      </>
    ),
    send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z" />,
    cycle: <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />,
    chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
    bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
    feather: <path d="M20 4c-7 0-12 5-13 13l-3 3M7 17h7c3 0 6-3 6-6M9 12h7" />,
    badge: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="m9 14.5-1.5 7L12 19l4.5 2.5-1.5-7" />
      </>
    ),
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    cloud: <path d="M7 18a5 5 0 0 1-.6-10A6.5 6.5 0 0 1 19 9.5a4.3 4.3 0 0 1-1 8.5H7z" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name]}
    </svg>
  );
}
