"use client";

import { useSyncExternalStore } from "react";

export type SessionUser = { id: string; email: string; name: string; hasPassword: boolean; google: boolean };

/** undefined = still loading, null = signed out */
let user: SessionUser | null | undefined;
let request: Promise<void> | null = null;
const listeners = new Set<() => void>();

function load() {
  request ??= fetch("/api/auth/me", { cache: "no-store" })
    .then((res) => (res.ok ? (res.json() as Promise<{ user: SessionUser }>) : null))
    .then((data) => {
      user = data?.user ?? null;
    })
    .catch(() => {
      user = null;
    })
    .finally(() => listeners.forEach((l) => l()));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  load();
  return () => listeners.delete(cb);
}

/** The signed-in user, from the backend. */
export function useSession() {
  return useSyncExternalStore(
    subscribe,
    () => user,
    () => undefined,
  );
}
