"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/useSession";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

/** Avatar button with account links and sign-out (desktop header). */
export default function UserMenu() {
  const user = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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
    <div ref={ref} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand ring-1 ring-brand/15 transition hover:ring-brand/40"
      >
        {user ? initials(user.name) : ""}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 w-64 overflow-hidden rounded-xl bg-white py-1 text-sm shadow-lg ring-1 ring-slate-200"
        >
          {user && (
            <div className="border-b border-slate-100 px-4 py-3">
              <div className="truncate font-medium text-navy">{user.name}</div>
              <div className="truncate text-xs text-slate-500">{user.email}</div>
            </div>
          )}
          {[
            { href: "/dashboard", label: "Dashboard" },
            { href: "/create", label: "New invoice" },
            { href: "/account", label: "Account & billing" },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-navy"
            >
              {l.label}
            </Link>
          ))}
          <form action="/api/auth/logout" method="post" className="border-t border-slate-100">
            <button type="submit" role="menuitem" className="block w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50">
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
