import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { slugify } from "@/components/blog/Prose";
import { PostCard, PostMetaLine } from "@/components/blog/PostCard";
import { POSTS, getPost, relatedPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: `${post.title} | prompt2invoice`,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      section: post.category,
      tags: post.keywords,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

export default async function BlogPost({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { Content } = post;
  const url = `${SITE_URL}/blog/${post.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.published,
      dateModified: post.updated ?? post.published,
      mainEntityOfPage: url,
      url,
      image: `${SITE_URL}/opengraph-image.png`,
      keywords: post.keywords.join(", "),
      articleSection: post.category,
      author: { "@type": "Organization", name: "prompt2invoice", url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: "prompt2invoice",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/logo-512.png` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <main className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="relative overflow-hidden border-b border-slate-100">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 h-[26rem] bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-brand">Home</Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/blog" className="hover:text-brand">Blog</Link>
              </li>
            </ol>
          </nav>
          <div className="mt-5">
            <PostMetaLine category={post.category} published={post.published} minutes={post.readingMinutes} />
          </div>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-[2.6rem]">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600">{post.description}</p>
          <div className="mt-6 flex items-center gap-3 text-sm text-slate-500">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft">
              <LogoMark className="h-5 w-auto" />
            </span>
            <span>
              By the <span className="font-medium text-navy">prompt2invoice</span> team
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:py-14">
        <article className="prose-blog mx-auto w-full max-w-3xl lg:mx-0 lg:justify-self-end">
          <Content />
        </article>

        {post.toc.length > 0 && (
          <aside className="order-first lg:order-none">
            <nav
              aria-label="On this page"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm lg:sticky lg:top-24"
            >
              <p className="font-semibold text-navy">On this page</p>
              <ol className="mt-3 space-y-2 text-slate-600">
                {post.toc.map((h) => (
                  <li key={h}>
                    <a href={`#${slugify(h)}`} className="block leading-snug transition hover:translate-x-0.5 hover:text-brand">
                      {h}
                    </a>
                  </li>
                ))}
              </ol>
              <Link
                href="/signup?next=%2Fcreate"
                className="mt-5 block rounded-full bg-brand px-4 py-2 text-center font-medium text-white transition hover:bg-brand-dark"
              >
                Create an invoice free
              </Link>
            </nav>
          </aside>
        )}
      </div>

      <section className="border-t border-slate-100 bg-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold text-navy">Keep reading</h2>
            <Link href="/blog" className="text-sm font-medium text-brand hover:underline">
              All articles →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts(post).map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
