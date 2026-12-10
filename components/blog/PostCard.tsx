import Link from "next/link";
import { Sparkle } from "@/components/Logo";
import { formatPostDate, type PostMeta } from "@/lib/blog";

export function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10"
    >
      <CategoryArt category={post.category} className="mb-5 grid h-12 w-12" small />
      <PostMetaLine category={post.category} published={post.published} minutes={post.readingMinutes} />
      <h3 className="mt-2 text-lg font-semibold leading-snug text-navy transition group-hover:text-brand">{post.title}</h3>
      <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{post.description}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
        Read more <span aria-hidden className="transition group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}

export function PostMetaLine({ category, published, minutes }: { category: string; published: string; minutes: number }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500">
      <span className="text-accent">{category}</span>
      <span aria-hidden>·</span>
      <time dateTime={published}>{formatPostDate(published)}</time>
      <span aria-hidden>·</span>
      <span>{minutes} min read</span>
    </p>
  );
}

/** A small illustration per category, drawn in the logo's style. */
export function CategoryArt({ category, className = "", small = false }: { category: string; className?: string; small?: boolean }) {
  const icon =
    category === "Getting paid" ? (
      <path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3" />
    ) : category === "Tax & compliance" ? (
      <path d="M5 19 19 5M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    ) : (
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" />
    );
  return (
    <div
      aria-hidden
      className={`relative place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white ${className}`}
    >
      <svg viewBox="0 0 24 24" className={small ? "h-6 w-6" : "h-16 w-16"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {icon}
      </svg>
      <Sparkle className={`absolute text-accent ${small ? "-right-1 -top-1 h-4 w-4" : "right-4 top-4 h-7 w-7 animate-twinkle"}`} />
    </div>
  );
}
