"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/Logo";

const inputCls =
  "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

const MESSAGES: Record<string, { tone: "ok" | "warn"; text: string }> = {
  signed_out: { tone: "ok", text: "You’re signed out." },
  google_not_configured: { tone: "warn", text: "Google sign-in isn’t set up yet. Use your email and password." },
  google_expired: { tone: "warn", text: "Google sign-in took too long. Please try again." },
  google_cancelled: { tone: "warn", text: "Google sign-in was cancelled." },
  google_unverified: { tone: "warn", text: "Your Google account’s email isn’t verified." },
  google_failed: { tone: "warn", text: "Google sign-in failed. Please try again." },
};

export default function AuthForm({
  mode,
  next,
  message,
}: {
  mode: "login" | "signup";
  next: string;
  message?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const notice = message ? MESSAGES[message] : undefined;
  const isSignup = mode === "signup";
  const withNext = (path: string) => (next === "/dashboard" ? path : `${path}?next=${encodeURIComponent(next)}`);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const form = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      // Full navigation so every component picks up the new session.
      window.location.assign(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <LogoMark className="mb-5 h-12 w-auto" animated />
      <h1 className="text-2xl font-bold text-navy">{isSignup ? "Create your account" : "Sign in"}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {isSignup
          ? "Start with 5 free AI invoices a month. No card needed."
          : "Welcome back to prompt2invoice."}
      </p>

      {notice && !error && (
        <p
          className={`mt-4 rounded-lg px-3 py-2 text-sm ${
            notice.tone === "ok" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"
          }`}
        >
          {notice.text}
        </p>
      )}
      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <a
        href={`/api/auth/google?next=${encodeURIComponent(next)}`}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-navy hover:bg-slate-50"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.7 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.8 6C6.6 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </a>

      <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        or
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={submit} className="space-y-3">
        {isSignup && (
          <label className="block text-xs font-medium text-slate-500">
            Name
            <input name="name" required maxLength={80} autoComplete="name" className={inputCls} />
          </label>
        )}
        <label className="block text-xs font-medium text-slate-500">
          Email
          <input name="email" type="email" required autoComplete="email" className={inputCls} />
        </label>
        <label className="block text-xs font-medium text-slate-500">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={isSignup ? 8 : undefined}
            autoComplete={isSignup ? "new-password" : "current-password"}
            className={inputCls}
          />
          {isSignup && <span className="mt-1 block font-normal text-slate-400">At least 8 characters.</span>}
        </label>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      {isSignup && (
        <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="underline hover:text-navy">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-navy">
            Privacy Policy
          </Link>
          .
        </p>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        {isSignup ? "Already have an account? " : "New to prompt2invoice? "}
        <Link href={withNext(isSignup ? "/login" : "/signup")} className="font-medium text-brand hover:underline">
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
