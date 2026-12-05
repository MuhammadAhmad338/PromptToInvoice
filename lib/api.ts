import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");

/**
 * GET a backend endpoint from a Server Component, forwarding the visitor's cookies.
 * Returns null for 4xx responses other than 401; redirects to the login page on 401
 * when `loginNext` is given.
 */
export async function apiGet<T>(path: string, opts: { loginNext?: string } = {}): Promise<T | null> {
  const cookieHeader = (await cookies())
    .getAll()
    .map((c) => `${c.name}=${encodeURIComponent(c.value)}`)
    .join("; ");

  const res = await fetch(`${BACKEND_URL}/api${path}`, {
    headers: { cookie: cookieHeader, accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 401 && opts.loginNext !== undefined) {
    redirect(`/login?next=${encodeURIComponent(opts.loginNext)}`);
  }
  if (!res.ok) {
    if (res.status >= 500) console.error(`API ${path} failed with ${res.status}`);
    return null;
  }
  return (await res.json()) as T;
}
