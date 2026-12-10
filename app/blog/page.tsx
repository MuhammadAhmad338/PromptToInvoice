import type { Metadata } from "next";
import Link from "next/link";
import { Sparkle } from "@/components/Logo";
import Reveal from "@/components/Reveal";
import { CategoryArt, PostCard, PostMetaLine } from "@/components/blog/PostCard";
import { POSTS } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

const TITLE = "Invoicing & Getting Paid Blog — prompt2invoice";
const DESCRIPTION =
  "Practical guides for freelancers and small businesses: how to write invoices, payment terms, reminder emails, VAT rules and getting paid faster.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: "prompt2invoice blog" }] },
  },
  openGraph: { type: "website", url: "/blog", title: TITLE, description: DESCRIPTION },
};

export default function BlogIndex() {
  const [featured, ...rest] = POSTS;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "prompt2invoice blog",
    url: `${SITE_URL}/blog`,
    description: DESCRIPTION,
    blogPost: POSTS.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${SITE_URL}/blog/${p.slug}`,
      datePublished: p.published,
    })),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="relative overflow-hidden bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 h-[28rem] bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand">
            <Sparkle className="h-3.5 w-3.5 text-accent" /> The prompt2invoice blog
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Invoicing guides for freelancers &amp; small businesses
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Write better invoices, choose the right payment terms and get paid faster, without an accounting
            degree.
          </p>

          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              className="group mt-10 grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10 sm:p-8 md:grid-cols-[1fr_auto]"
            >
              <div>
                <PostMetaLine category={featured.category} published={featured.published} minutes={featured.readingMinutes} />
                <h2 className="mt-3 text-2xl font-bold text-navy transition group-hover:text-brand sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-2xl text-slate-600">{featured.description}</p>
                <span className="mt-5 inline-flex items-center gap-1 font-medium text-brand">
                  Read the guide <span aria-hidden className="transition group-hover:translate-x-1">→</span>
                </span>
              </div>
              <CategoryArt category={featured.category} className="hidden h-40 w-40 md:grid" />
            </Link>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 100}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
