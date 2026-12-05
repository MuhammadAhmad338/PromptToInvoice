"use client";

/*
 * Business profiles and saved invoices, stored in the backend database per account.
 *
 * A small in-memory cache serves the hooks: changes apply locally right away (optimistic)
 * and are sent to the API in the background. If a request fails, the cache reloads from
 * the server so the UI never drifts from what's actually saved.
 */
import { useMemo, useSyncExternalStore } from "react";
import { computeTotals, DEFAULT_BRANDING, type Branding, type BusinessProfile, type Invoice } from "@/lib/invoice";

export type Profile = BusinessProfile & { id: string; branding: Branding };
export type ProfileState = { activeId: string; profiles: Profile[] };

export type InvoiceStatus = "draft" | "sent" | "paid";

export type SavedInvoice = {
  id: string;
  invoice: Invoice;
  profileId: string;
  status: InvoiceStatus;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
};

type State = { profiles: ProfileState | null; invoices: SavedInvoice[] | null };

const EMPTY: State = { profiles: null, invoices: null };
let state: State = EMPTY;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  ensureLoaded();
  return () => listeners.delete(cb);
}

function useStore() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

// ---------- API ----------

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: init?.method ?? "GET",
    headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  if (res.status === 401) {
    const login = new URL("/login", location.origin);
    login.searchParams.set("next", location.pathname + location.search);
    window.location.assign(login.href);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error ?? "Request failed.");
  return data as T;
}

let loading: Promise<void> | null = null;

function ensureLoaded() {
  loading ??= (async () => {
    await importBrowserData();
    await reload();
  })().catch((error) => {
    console.error("Could not load your data:", error);
    loading = null;
  });
}

async function reload() {
  const [profiles, invoices] = await Promise.all([
    api<ProfileState>("/profiles"),
    api<SavedInvoice[]>("/invoices"),
  ]);
  set({ profiles, invoices });
}

/** Report a failed save and resync with the server. */
function failed(error: unknown) {
  console.error(error);
  alert(error instanceof Error ? error.message : "Couldn't save your change. Please try again.");
  void reload().catch(() => {});
}

function newId() {
  return crypto.randomUUID();
}

// ---------- one-time import of data saved before accounts existed ----------

const LEGACY_KEYS = { profiles: "pti.profiles", profile: "pti.businessProfile", invoices: "pti.invoices" };

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function importBrowserData() {
  const stored = readJSON<ProfileState>(LEGACY_KEYS.profiles);
  const single = readJSON<BusinessProfile>(LEGACY_KEYS.profile);
  const invoices = readJSON<SavedInvoice[]>(LEGACY_KEYS.invoices);
  const profiles = stored?.profiles?.length
    ? stored.profiles
    : single
      ? [{ ...single, id: "default", branding: DEFAULT_BRANDING }]
      : [];
  const hasProfileData = profiles.some((p) => p.name || p.address || p.branding?.logo);
  if (!hasProfileData && !invoices?.length) {
    Object.values(LEGACY_KEYS).forEach((k) => localStorage.removeItem(k));
    return;
  }
  await api("/import", {
    method: "POST",
    body: { profiles, activeId: stored?.activeId, invoices: Array.isArray(invoices) ? invoices : [] },
  });
  Object.values(LEGACY_KEYS).forEach((k) => localStorage.removeItem(k));
}

// ---------- business profiles ----------

const placeholderProfile: Profile = { id: "", name: "", email: "", address: "", branding: DEFAULT_BRANDING };

// Typing in profile fields sends one request per pause, not per keystroke.
const pendingPatches = new Map<string, { patch: Partial<Profile>; timer: ReturnType<typeof setTimeout> }>();

function queueProfilePatch(id: string, patch: Partial<Profile>) {
  const pending = pendingPatches.get(id);
  if (pending) clearTimeout(pending.timer);
  const merged = { ...pending?.patch, ...patch };
  const timer = setTimeout(() => {
    pendingPatches.delete(id);
    const { name, email, address, branding } = merged;
    api(`/profiles/${id}`, { method: "PATCH", body: { name, email, address, branding } }).catch(failed);
  }, 500);
  pendingPatches.set(id, { patch: merged, timer });
}

/** Stable across renders, so it's safe as an effect dependency. */
function selectProfile(id: string) {
  const s = state.profiles;
  if (!s || s.activeId === id || !s.profiles.some((p) => p.id === id)) return;
  set({ profiles: { ...s, activeId: id } });
  api("/profiles/active", { method: "PUT", body: { id } }).catch(failed);
}

export function useProfiles(maxProfiles: number) {
  const { profiles: loaded } = useStore();
  const all = loaded?.profiles ?? [];

  // Profiles beyond the plan's limit are kept but not usable until the plan allows them.
  const usable = all.slice(0, Math.max(1, maxProfiles));
  const active = usable.find((p) => p.id === loaded?.activeId) ?? usable[0] ?? placeholderProfile;

  return {
    loaded: loaded !== null,
    profiles: all,
    usable,
    active,
    canAdd: loaded !== null && all.length < maxProfiles,
    update(id: string, patch: Partial<Profile>) {
      const s = state.profiles;
      if (!s || !id) return;
      set({ profiles: { ...s, profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)) } });
      queueProfilePatch(id, patch);
    },
    select: selectProfile,
    add() {
      const s = state.profiles;
      if (!s || s.profiles.length >= maxProfiles) return;
      const p: Profile = { ...placeholderProfile, id: newId(), name: `Business ${s.profiles.length + 1}` };
      set({ profiles: { activeId: p.id, profiles: [...s.profiles, p] } });
      api("/profiles", { method: "POST", body: { id: p.id, name: p.name } }).catch(failed);
    },
    remove(id: string) {
      const s = state.profiles;
      if (!s) return;
      const profiles = s.profiles.filter((p) => p.id !== id);
      if (!profiles.length) return;
      set({ profiles: { activeId: profiles[0].id, profiles } });
      api<ProfileState>(`/profiles/${id}`, { method: "DELETE" })
        .then((fresh) => set({ profiles: fresh }))
        .catch(failed);
    },
  };
}

// ---------- saved invoices ----------

export function useInvoices() {
  const { invoices: loaded } = useStore();
  const invoices = useMemo(
    () => [...(loaded ?? [])].sort((a, b) => b.invoice.issueDate.localeCompare(a.invoice.issueDate)),
    [loaded],
  );

  return {
    loaded: loaded !== null,
    invoices,
    /** Insert or update; returns the saved record's id right away. */
    save(invoice: Invoice, profileId: string, id?: string): string {
      const list = state.invoices ?? [];
      const now = new Date().toISOString();
      const existing = id ? list.find((s) => s.id === id) : undefined;
      const record: SavedInvoice = existing
        ? { ...existing, invoice, profileId, updatedAt: now }
        : { id: id ?? newId(), invoice, profileId, status: "draft", createdAt: now, updatedAt: now, paidAt: null };
      set({ invoices: existing ? list.map((s) => (s.id === record.id ? record : s)) : [...list, record] });
      api<SavedInvoice>(`/invoices/${record.id}`, { method: "PUT", body: { invoice, profileId } }).catch(failed);
      return record.id;
    },
    setStatus(id: string, status: InvoiceStatus) {
      const list = state.invoices ?? [];
      set({
        invoices: list.map((s) =>
          s.id === id
            ? { ...s, status, paidAt: status === "paid" ? (s.paidAt ?? new Date().toISOString()) : null }
            : s,
        ),
      });
      api(`/invoices/${id}/status`, { method: "PATCH", body: { status } }).catch(failed);
    },
    remove(id: string) {
      set({ invoices: (state.invoices ?? []).filter((s) => s.id !== id) });
      api(`/invoices/${id}`, { method: "DELETE" }).catch(failed);
    },
  };
}

export function invoiceTotal(s: SavedInvoice) {
  return computeTotals(s.invoice).total;
}
