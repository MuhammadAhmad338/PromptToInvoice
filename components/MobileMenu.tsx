"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/useSession";

const APP_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/create", label: "New invoice" },
  { href: "/account", label: "Account & billing" },
];
const SITE_LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { href: "/login", label: "Sign in" },
];

/** Header menu for screens narrower than md. */
export default function MobileMenu({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const links = signedIn ? APP_LINKS : SITE_LINKS;
  const ref = useRef<HTMLDivElement>(null);

  // Close on Escape or a tap outside. (A fixed backdrop can't be used: the header's
  // backdrop-blur makes fixed children position relative to the header.)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={ref} className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid h-10 w-10 place-items-center rounded-lg text-navy hover:bg-slate-100"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
        </svg>
      </button>
      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-16 z-20 border-b border-slate-200 bg-white px-4 py-2 shadow-lg"
        >
          {signedIn && <SignedInAs />}
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-base text-navy hover:bg-slate-50"
            >
              {l.label}
            </Link>
          ))}
          {signedIn && (
            <form action="/api/auth/logout" method="post" className="border-t border-slate-100">
              <button
                type="submit"
                className="block w-full rounded-lg px-3 py-3 text-left text-base text-navy hover:bg-slate-50"
              >
                Sign out
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

/** Only mounted when signed in, so signed-out visitors never request the session. */
function SignedInAs() {
  const user = useSession();
  if (!user) return null;
  return (
    <div className="border-b border-slate-100 px-3 py-3">
      <div className="truncate font-medium text-navy">{user.name}</div>
      <div className="truncate text-sm text-slate-500">{user.email}</div>
    </div>
  );
}
