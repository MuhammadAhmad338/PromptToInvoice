import { cookies } from "next/headers";
import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
import UserMenu from "@/components/UserMenu";

const link = "hidden text-slate-600 transition hover:text-navy md:block";
const cta =
  "shrink-0 whitespace-nowrap rounded-full bg-brand px-4 py-2 font-medium text-white shadow-sm transition hover:bg-brand-dark";

/** Header links. Reads the session cookie, so it streams in behind a Suspense boundary. */
export default async function SiteNav() {
  const signedIn = (await cookies()).has("pti_session");

  if (signedIn) {
    return (
      <div className="flex items-center gap-2 text-sm md:gap-6">
        <Link href="/dashboard" className={link}>
          Dashboard
        </Link>
        <Link href="/account" className={link}>
          Account
        </Link>
        <Link href="/create" className={cta}>
          <span className="sm:hidden">Create</span>
          <span className="hidden sm:inline">New invoice</span>
        </Link>
        <UserMenu />
        <MobileMenu signedIn />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm md:gap-6">
      <Link href="/#how" className={link}>
        How it works
      </Link>
      <Link href="/#pricing" className={link}>
        Pricing
      </Link>
      <Link href="/blog" className={link}>
        Blog
      </Link>
      <Link href="/login" className={link}>
        Sign in
      </Link>
      <Link href="/signup" className={cta}>
        <span className="sm:hidden">Start free</span>
        <span className="hidden sm:inline">Get started free</span>
      </Link>
      <MobileMenu signedIn={false} />
    </div>
  );
}

/** Same footprint as the nav while it streams in, so the header doesn't jump. */
export function SiteNavFallback() {
  return <div className="h-9 w-40" aria-hidden />;
}
