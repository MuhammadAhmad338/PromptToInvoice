"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import InvoicePreview from "@/components/InvoicePreview";
import {
  CURRENCIES,
  DEFAULT_BRANDING,
  newInvoiceNumber,
  TEMPLATES,
  type Currency,
  type Invoice,
  type InvoiceDraft,
  type LineItem,
} from "@/lib/invoice";
import type { AccountInfo } from "@/lib/plans";
import { useInvoices, useProfiles, type Profile } from "@/lib/store";
import { useAccount } from "@/lib/useAccount";

const EXAMPLES = [
  "10 hours of consulting for Acme Corp at $120/hour, due in 30 days",
  "Logo design for Bloom Café (€650 flat) plus 3 social media templates at €90 each, 19% VAT, net 14",
  "Built a Shopify store for Northwind Ltd: setup $1,500, 12 hours of customization at $85/hr, 10% discount",
];

const MAX_LOGO_BYTES = 200 * 1024;

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const labelCls = "mb-1 block text-xs font-medium text-slate-500";

export default function InvoiceGenerator({ invoiceId }: { invoiceId?: string }) {
  const { account, setAccount } = useAccount();
  const ent = account.entitlements;
  const profiles = useProfiles(ent.maxProfiles);
  const profile = profiles.active;
  const store = useInvoices();

  const [prompt, setPrompt] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>("USD");
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [savedId, setSavedId] = useState<string | undefined>(undefined);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; upgrade?: boolean } | null>(null);

  // Open a saved invoice from the dashboard (/create?invoice=<id>) once data has loaded.
  const [opened, setOpened] = useState<{ id: string; profileId: string | null } | null>(null);
  if (invoiceId && opened?.id !== invoiceId && store.loaded && profiles.loaded) {
    const saved = store.invoices.find((s) => s.id === invoiceId);
    setOpened({ id: invoiceId, profileId: saved?.profileId ?? null });
    if (saved) {
      setInvoice(saved.invoice);
      setSavedId(saved.id);
    }
  }
  const selectProfile = profiles.select;
  useEffect(() => {
    if (opened?.profileId) selectProfile(opened.profileId);
  }, [opened, selectProfile]);

  const branding = ent.brandedTemplates ? profile.branding : DEFAULT_BRANDING;
  // The "from" block always reflects the selected business profile.
  const current: Invoice | null = invoice && {
    ...invoice,
    from: { name: profile.name, email: profile.email, address: profile.address },
  };

  function updateProfile(patch: Partial<Profile>) {
    profiles.update(profile.id, patch);
  }

  async function generate() {
    if (prompt.trim().length < 3) {
      setError({ message: "Describe the work you want to invoice." });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, defaultCurrency, today: todayISO() }),
      });
      const data = (await res.json()) as {
        draft?: InvoiceDraft;
        error?: string;
        code?: string;
        usage?: { used: number; limit: number | null };
      };
      if (data.usage) {
        const usage = data.usage;
        setAccount((a) => (a ? { ...a, usage: { ...a.usage, ...usage } } : a));
      }
      if (data.code === "limit_reached") {
        setError({ message: data.error ?? "Monthly limit reached.", upgrade: true });
        return;
      }
      if (!res.ok || !data.draft) throw new Error(data.error ?? "Generation failed.");
      setInvoice({
        ...data.draft,
        number: invoice?.number ?? newInvoiceNumber(),
        from: { name: profile.name, email: profile.email, address: profile.address },
      });
      setSavedAt(null);
      // On small screens the preview sits below the form: bring it into view.
      if (window.matchMedia("(max-width: 1023px)").matches) {
        requestAnimationFrame(() => document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" }));
      }
    } catch (e) {
      setError({ message: e instanceof Error ? e.message : "Generation failed." });
    } finally {
      setLoading(false);
    }
  }

  function startBlank() {
    const today = todayISO();
    setSavedId(undefined);
    setSavedAt(null);
    setInvoice({
      number: newInvoiceNumber(),
      from: { name: profile.name, email: profile.email, address: profile.address },
      client: { name: "", email: null, address: null },
      currency: defaultCurrency,
      issueDate: today,
      dueDate: addDays(today, 14),
      lineItems: [{ description: "", quantity: 1, unitPrice: 0 }],
      taxRate: 0,
      discount: 0,
      notes: null,
    });
  }

  function save() {
    if (!current || !profiles.loaded) return;
    setSavedId(store.save(current, profile.id, savedId));
    setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  }

  function printInvoice() {
    save();
    window.print();
  }

  function newInvoice() {
    setInvoice(null);
    setSavedId(undefined);
    setSavedAt(null);
    setPrompt("");
  }

  function patch(p: Partial<Invoice>) {
    if (invoice) {
      setInvoice({ ...invoice, ...p });
      setSavedAt(null);
    }
  }

  function patchItem(i: number, p: Partial<LineItem>) {
    if (!invoice) return;
    patch({ lineItems: invoice.lineItems.map((li, idx) => (idx === i ? { ...li, ...p } : li)) });
  }

  return (
    <main
      className={`mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8 lg:py-10 ${
        current ? "pb-28 lg:pb-10" : ""
      }`}
    >
      {/* ---------- Left: prompt + editor ---------- */}
      <section className="no-print space-y-6">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h1 className="text-2xl font-bold text-navy">Describe the work</h1>
            <PlanBadge account={account} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Write it the way you’d say it. AI drafts the invoice and you can edit anything after.
          </p>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) generate();
            }}
            rows={4}
            placeholder="e.g. 10 hours of consulting for Acme Corp at $120/hour, due in 30 days"
            className={`${inputCls} mt-4 resize-y text-base`}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setPrompt(ex)}
                className="rounded-full bg-brand-soft px-3 py-1 text-left text-xs text-brand hover:bg-brand/15"
              >
                {ex.length > 48 ? `${ex.slice(0, 48)}…` : ex}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={generate}
              disabled={loading}
              className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {loading ? "Generating…" : invoice ? "Regenerate" : "Generate invoice"}
            </button>
            <label className="flex items-center gap-2 text-sm text-slate-500">
              Default currency
              <select
                value={defaultCurrency}
                onChange={(e) => setDefaultCurrency(e.target.value as Currency)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-navy"
              >
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {!invoice && (
              <button type="button" onClick={startBlank} className="text-sm text-slate-500 underline">
                or start blank
              </button>
            )}
          </div>
          {error && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error.message}
              {error.upgrade && (
                <>
                  {" "}
                  <Link href="/#pricing" className="font-medium underline">
                    See plans
                  </Link>
                  {" · "}
                  <button type="button" onClick={startBlank} className="font-medium underline">
                    Write one by hand
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <ProfilePanel profiles={profiles} maxProfiles={ent.maxProfiles} onChange={updateProfile} />

        <BrandingPanel profile={profile} enabled={ent.brandedTemplates} onChange={updateProfile} />

        {/* Editor */}
        {invoice && (
          <div className="space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <h2 className="font-semibold text-navy">Edit details</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Client name</label>
                <input
                  className={inputCls}
                  value={invoice.client.name}
                  onChange={(e) => patch({ client: { ...invoice.client, name: e.target.value } })}
                />
              </div>
              <div>
                <label className={labelCls}>Client email</label>
                <input
                  className={inputCls}
                  value={invoice.client.email ?? ""}
                  onChange={(e) => patch({ client: { ...invoice.client, email: e.target.value || null } })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Client address</label>
                <input
                  className={inputCls}
                  value={invoice.client.address ?? ""}
                  onChange={(e) => patch({ client: { ...invoice.client, address: e.target.value || null } })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <label className={labelCls}>Invoice #</label>
                <input className={inputCls} value={invoice.number} onChange={(e) => patch({ number: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Issue date</label>
                <input type="date" className={inputCls} value={invoice.issueDate} onChange={(e) => patch({ issueDate: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Due date</label>
                <input type="date" className={inputCls} value={invoice.dueDate} onChange={(e) => patch({ dueDate: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Currency</label>
                <select
                  className={inputCls}
                  value={invoice.currency}
                  onChange={(e) => patch({ currency: e.target.value as Currency })}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1 hidden grid-cols-[1fr_4.5rem_6rem_2rem] gap-2 text-xs font-medium text-slate-500 sm:grid">
                <span>Description</span>
                <span>Qty</span>
                <span>Unit price</span>
                <span />
              </div>
              <div className="space-y-2">
                {invoice.lineItems.map((li, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[1fr_1fr_2.75rem] gap-2 rounded-xl bg-slate-50 p-2 sm:grid-cols-[1fr_4.5rem_6rem_2rem] sm:bg-transparent sm:p-0"
                  >
                    <input
                      className={`${inputCls} col-span-3 sm:col-span-1`}
                      placeholder="Description"
                      aria-label="Description"
                      value={li.description}
                      onChange={(e) => patchItem(i, { description: e.target.value })}
                    />
                    <input
                      type="number"
                      step="any"
                      inputMode="decimal"
                      className={inputCls}
                      placeholder="Qty"
                      aria-label="Quantity"
                      value={li.quantity}
                      onChange={(e) => patchItem(i, { quantity: Number(e.target.value) })}
                    />
                    <input
                      type="number"
                      step="any"
                      inputMode="decimal"
                      className={inputCls}
                      placeholder="Unit price"
                      aria-label="Unit price"
                      value={li.unitPrice}
                      onChange={(e) => patchItem(i, { unitPrice: Number(e.target.value) })}
                    />
                    <button
                      type="button"
                      aria-label="Remove line item"
                      disabled={invoice.lineItems.length === 1}
                      onClick={() => patch({ lineItems: invoice.lineItems.filter((_, idx) => idx !== i) })}
                      className="min-h-10 rounded-lg text-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  patch({ lineItems: [...invoice.lineItems, { description: "", quantity: 1, unitPrice: 0 }] })
                }
                className="mt-2 py-1 text-sm font-medium text-brand hover:underline"
              >
                + Add line item
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Tax rate (%)</label>
                <input
                  type="number"
                  step="any"
                  className={inputCls}
                  value={invoice.taxRate}
                  onChange={(e) => patch({ taxRate: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className={labelCls}>Discount ({invoice.currency})</label>
                <input
                  type="number"
                  step="any"
                  className={inputCls}
                  value={invoice.discount}
                  onChange={(e) => patch({ discount: Number(e.target.value) })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Notes / payment terms</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={invoice.notes ?? ""}
                  onChange={(e) => patch({ notes: e.target.value || null })}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ---------- Right: preview ---------- */}
      <section id="preview" className="scroll-mt-20 lg:sticky lg:top-24 lg:self-start">
        {current ? (
          <>
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-navy">
                Preview
                {savedAt && <span className="ml-2 text-xs font-normal text-green-600">Saved {savedAt}</span>}
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={newInvoice}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-navy hover:bg-slate-50"
                >
                  New
                </button>
                <button
                  type="button"
                  onClick={save}
                  className="hidden rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-navy hover:bg-slate-50 lg:block"
                >
                  {savedId ? "Save changes" : "Save to dashboard"}
                </button>
                <button
                  type="button"
                  onClick={printInvoice}
                  className="hidden rounded-full bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy/90 lg:block"
                >
                  Download PDF / Print
                </button>
              </div>
            </div>
            <InvoicePreview invoice={current} branding={branding} />

            {/* Phones and tablets: actions stay within thumb reach */}
            <div className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
              <div className="mx-auto flex max-w-xl gap-2">
                <button
                  type="button"
                  onClick={() => document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" })}
                  className="flex-1 rounded-full border border-slate-200 px-3 py-2.5 text-sm font-medium text-navy"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={save}
                  className="flex-1 rounded-full border border-slate-200 px-3 py-2.5 text-sm font-medium text-navy"
                >
                  {savedAt ? "Saved ✓" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={printInvoice}
                  className="flex-1 rounded-full bg-navy px-3 py-2.5 text-sm font-medium text-white"
                >
                  PDF
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="no-print grid min-h-56 place-items-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-400 lg:min-h-[28rem] lg:p-10">
            <div>
              <div className="text-4xl">🧾</div>
              <p className="mt-3 font-medium text-slate-500">Your invoice will appear here</p>
              <p className="mt-1 text-sm">
                Describe the work <span className="lg:hidden">above</span>
                <span className="hidden lg:inline">on the left</span> and press Generate.
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function PlanBadge({ account }: { account: AccountInfo }) {
  const { used, limit } = account.usage;
  if (limit === null) {
    return (
      <Link href="/account" className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
        {account.planName} · Unlimited
      </Link>
    );
  }
  const left = Math.max(0, limit - used);
  return (
    <Link
      href="/#pricing"
      className={`rounded-full px-3 py-1 text-xs font-medium ${left === 0 ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"
        }`}
      title="Upgrade for unlimited AI invoices"
    >
      {left} of {limit} AI invoices left this month
    </Link>
  );
}

function UpgradeHint({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 rounded-lg bg-brand-soft px-3 py-2 text-xs text-brand">
      {children}{" "}
      <Link href="/#pricing" className="font-medium underline">
        Upgrade
      </Link>
    </p>
  );
}

function ProfilePanel({
  profiles,
  maxProfiles,
  onChange,
}: {
  profiles: ReturnType<typeof useProfiles>;
  maxProfiles: number;
  onChange: (patch: Partial<Profile>) => void;
}) {
  const profile = profiles.active;
  const multi = maxProfiles > 1;
  const locked = profiles.profiles.length - profiles.usable.length;

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-navy">
          {multi ? "Business profile" : "Your business profile"}{" "}
          <span className="text-xs font-normal text-slate-400">(saved to your account)</span>
        </h2>
        {multi && (
          <span className="text-xs text-slate-400">
            {profiles.profiles.length} / {maxProfiles}
          </span>
        )}
      </div>

      {multi && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select
            value={profile.id}
            onChange={(e) => profiles.select(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy"
            aria-label="Active business profile"
          >
            {profiles.usable.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name || "Untitled profile"}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={profiles.add}
            disabled={!profiles.canAdd}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-navy hover:bg-slate-50 disabled:opacity-40"
          >
            + Add
          </button>
          {profiles.usable.length > 1 && (
            <button
              type="button"
              onClick={() => {
                if (confirm(`Delete the profile “${profile.name || "Untitled"}”?`)) profiles.remove(profile.id);
              }}
              className="rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              Delete
            </button>
          )}
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Business name</label>
          <input className={inputCls} value={profile.name} onChange={(e) => onChange({ name: e.target.value })} />
        </div>
        <div>
          <label className={labelCls}>Email</label>
          <input className={inputCls} value={profile.email} onChange={(e) => onChange({ email: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Address / tax ID</label>
          <textarea
            rows={2}
            className={inputCls}
            value={profile.address}
            onChange={(e) => onChange({ address: e.target.value })}
          />
        </div>
      </div>

      {!multi && <UpgradeHint>Bill from several businesses or brands? Business includes up to 10 profiles.</UpgradeHint>}
      {locked > 0 && (
        <p className="mt-3 text-xs text-slate-500">
          {locked} more saved profile{locked > 1 ? "s are" : " is"} hidden on your current plan.
        </p>
      )}
    </div>
  );
}

function BrandingPanel({
  profile,
  enabled,
  onChange,
}: {
  profile: Profile;
  enabled: boolean;
  onChange: (patch: Partial<Profile>) => void;
}) {
  const [logoError, setLogoError] = useState<string | null>(null);
  const b = profile.branding;
  const setBranding = (patch: Partial<Profile["branding"]>) => onChange({ branding: { ...b, ...patch } });

  function onLogo(file: File | undefined) {
    setLogoError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setLogoError("Please choose an image file.");
    if (file.size > MAX_LOGO_BYTES) return setLogoError("Logo must be under 200 KB.");
    const reader = new FileReader();
    reader.onload = () => setBranding({ logo: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <h2 className="font-semibold text-navy">
        Branding{" "}
        {!enabled && <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">Professional</span>}
      </h2>
      <fieldset disabled={!enabled} className={enabled ? "" : "opacity-50"}>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBranding({ template: t.id })}
              className={`rounded-lg border px-3 py-2 text-sm ${b.template === t.id ? "border-brand bg-brand-soft font-medium text-brand" : "border-slate-200 text-navy"
                }`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            Accent color
            <input
              type="color"
              value={b.color}
              onChange={(e) => setBranding({ color: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded border border-slate-200"
            />
          </label>
          <label className="cursor-pointer text-sm font-medium text-brand hover:underline">
            {b.logo ? "Replace logo" : "Upload logo"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onLogo(e.target.files?.[0])} />
          </label>
          {b.logo && (
            <button type="button" onClick={() => setBranding({ logo: null })} className="text-sm text-slate-400 hover:text-red-600">
              Remove logo
            </button>
          )}
        </div>
        {logoError && <p className="mt-2 text-xs text-red-600">{logoError}</p>}
      </fieldset>
      {!enabled && <UpgradeHint>Add your logo, colors and premium templates with Professional.</UpgradeHint>}
    </div>
  );
}
