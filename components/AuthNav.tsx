"use client";

import Link from "next/link";
import { useSession } from "@/lib/useSession";

/** Header sign-in / sign-out control (desktop). */
export default function AuthNav() {
  const user = useSession();
  if (user === undefined) return <span className="hidden w-14 md:block" aria-hidden />;
  if (!user) {
    return (
      <Link href="/login" className="hidden text-slate-600 hover:text-navy md:block">
        Sign in
      </Link>
    );
  }
  return (
    <form action="/api/auth/logout" method="post" className="hidden md:block">
      <button type="submit" className="text-slate-600 hover:text-navy" title={`Signed in as ${user.email}`}>
        Sign out
      </button>
    </form>
  );
}
