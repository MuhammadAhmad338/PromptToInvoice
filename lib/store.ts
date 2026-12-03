"use client";

/*
 * Browser-side storage for business profiles and saved invoices (localStorage).
 * TODO(auth + database): move to server storage so data follows the account across devices.
 */
import { useMemo, useSyncExternalStore } from "react";
import {
  computeTotals,
  DEFAULT_BRANDING,
  type Branding,
  type BusinessProfile,
  type Invoice,
} from "@/lib/invoice";

const PROFILES_KEY = "pti.profiles";
const LEGACY_PROFILE_KEY = "pti.businessProfile";
const INVOICES_KEY = "pti.invoices";
const CHANGE_EVENT = "pti:store";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function useStored(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
}

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

// ---------- business profiles ----------

export type Profile = BusinessProfile & { id: string; branding: Branding };
export type ProfileState = { activeId: string; profiles: Profile[] };

const blankProfile = (name = "", id = "default"): Profile => ({
  id,
  name,
  email: "",
  address: "",
  branding: { ...DEFAULT_BRANDING },
});

function parseProfiles(raw: string | null, legacy: string | null): ProfileState {
  try {
    if (raw) {
      const state = JSON.parse(raw) as ProfileState;
      if (state.profiles?.length) {
        state.profiles = state.profiles.map((p) => ({
          ...blankProfile(),
          ...p,
          branding: { ...DEFAULT_BRANDING, ...p.branding },
        }));
        if (!state.profiles.some((p) => p.id === state.activeId)) state.activeId = state.profiles[0].id;
        return state;
      }
    }
    if (legacy) {
      // Migrate the single profile saved by earlier versions.
      const p = { ...blankProfile(), ...JSON.parse(legacy), id: "default" };
      return { activeId: p.id, profiles: [p] };
    }
  } catch {
    /* fall through to a fresh profile */
  }
  return { activeId: "default", profiles: [blankProfile()] };
}

/** Mutations read current storage, never a possibly stale render snapshot. */
function freshProfiles() {
  return parseProfiles(localStorage.getItem(PROFILES_KEY), localStorage.getItem(LEGACY_PROFILE_KEY));
}

export function useProfiles(maxProfiles: number) {
  const raw = useStored(PROFILES_KEY);
  const legacy = useStored(LEGACY_PROFILE_KEY);
  const state = useMemo(() => parseProfiles(raw, legacy), [raw, legacy]);

  // Profiles beyond the plan's limit are kept but not usable until the plan allows them.
  const usable = state.profiles.slice(0, Math.max(1, maxProfiles));
  const active = usable.find((p) => p.id === state.activeId) ?? usable[0];

  return {
    profiles: state.profiles,
    usable,
    active,
    canAdd: state.profiles.length < maxProfiles,
    update(id: string, patch: Partial<Profile>) {
      const s = freshProfiles();
      write(PROFILES_KEY, { ...s, profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
    },
    select(id: string) {
      const s = freshProfiles();
      if (s.profiles.some((p) => p.id === id)) write(PROFILES_KEY, { ...s, activeId: id });
    },
    add() {
      const s = freshProfiles();
      if (s.profiles.length >= maxProfiles) return;
      const p = blankProfile(`Business ${s.profiles.length + 1}`, newId());
      write(PROFILES_KEY, { activeId: p.id, profiles: [...s.profiles, p] });
    },
    remove(id: string) {
      const profiles = freshProfiles().profiles.filter((p) => p.id !== id);
      if (!profiles.length) return;
      write(PROFILES_KEY, { activeId: profiles[0].id, profiles });
    },
  };
}

// ---------- saved invoices ----------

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

function parseInvoices(raw: string | null): SavedInvoice[] {
  try {
    const list = raw ? (JSON.parse(raw) as SavedInvoice[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function readSavedInvoice(id: string): SavedInvoice | undefined {
  return parseInvoices(localStorage.getItem(INVOICES_KEY)).find((s) => s.id === id);
}

export function useInvoices() {
  const raw = useStored(INVOICES_KEY);
  const invoices = useMemo(
    () => parseInvoices(raw).sort((a, b) => b.invoice.issueDate.localeCompare(a.invoice.issueDate)),
    [raw],
  );

  return {
    invoices,
    /** Insert or update; returns the saved record's id. */
    save(invoice: Invoice, profileId: string, id?: string): string {
      const list = parseInvoices(localStorage.getItem(INVOICES_KEY));
      const now = new Date().toISOString();
      const existing = id ? list.find((s) => s.id === id) : undefined;
      if (existing) {
        write(
          INVOICES_KEY,
          list.map((s) => (s.id === id ? { ...s, invoice, profileId, updatedAt: now } : s)),
        );
        return existing.id;
      }
      const record: SavedInvoice = {
        id: newId(),
        invoice,
        profileId,
        status: "draft",
        createdAt: now,
        updatedAt: now,
        paidAt: null,
      };
      write(INVOICES_KEY, [...list, record]);
      return record.id;
    },
    setStatus(id: string, status: InvoiceStatus) {
      const list = parseInvoices(localStorage.getItem(INVOICES_KEY));
      write(
        INVOICES_KEY,
        list.map((s) =>
          s.id === id
            ? { ...s, status, paidAt: status === "paid" ? (s.paidAt ?? new Date().toISOString()) : null }
            : s,
        ),
      );
    },
    remove(id: string) {
      write(
        INVOICES_KEY,
        parseInvoices(localStorage.getItem(INVOICES_KEY)).filter((s) => s.id !== id),
      );
    },
  };
}

export function invoiceTotal(s: SavedInvoice) {
  return computeTotals(s.invoice).total;
}
