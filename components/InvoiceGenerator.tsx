"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  CURRENCIES,
  computeTotals,
  formatDate,
  formatMoney,
  newInvoiceNumber,
  type BusinessProfile,
  type Currency,
  type Invoice,
  type InvoiceDraft,
  type LineItem,
} from "@/lib/invoice";

const PROFILE_KEY = "pti.businessProfile";

const EXAMPLES = [
  "10 hours of consulting for Acme Corp at $120/hour, due in 30 days",
  "Logo design for Bloom Café (€650 flat) plus 3 social media templates at €90 each, 19% VAT, net 14",
  "Built a Shopify store for Northwind Ltd: setup $1,500, 12 hours of customization at $85/hr, 10% discount",
];

const emptyProfile: BusinessProfile = { name: "", email: "", address: "" };

// Business profile persists in localStorage so it never has to be re-entered.
const PROFILE_EVENT = "pti:profile";
function subscribeProfile(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(PROFILE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(PROFILE_EVENT, cb);
  };
}
function parseProfile(raw: string | null): BusinessProfile {
  if (!raw) return emptyProfile;
  try {
    return { ...emptyProfile, ...JSON.parse(raw) };
  } catch {
    return emptyProfile;
  }
}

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

export default function InvoiceGenerator() {
  const [prompt, setPrompt] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>("USD");
  const rawProfile = useSyncExternalStore(
    subscribeProfile,
    () => localStorage.getItem(PROFILE_KEY),
    () => null,
  );
  const profile = useMemo(() => parseProfile(rawProfile), [rawProfile]);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateProfile(patch: Partial<BusinessProfile>) {
    const next = { ...profile, ...patch };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PROFILE_EVENT));
    if (invoice) setInvoice({ ...invoice, from: next });
  }

  async function generate() {
    if (prompt.trim().length < 3) {
      setError("Describe the work you want to invoice.");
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
      const data = (await res.json()) as { draft?: InvoiceDraft; error?: string };
      if (!res.ok || !data.draft) throw new Error(data.error ?? "Generation failed.");
      setInvoice({ ...data.draft, number: invoice?.number ?? newInvoiceNumber(), from: profile });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed.");
    } finally {
      setLoading(false);
    }
  }

  function startBlank() {
    const today = todayISO();
    setInvoice({
      number: newInvoiceNumber(),
      from: profile,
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

  function patch(p: Partial<Invoice>) {
    if (invoice) setInvoice({ ...invoice, ...p });
  }

  function patchItem(i: number, p: Partial<LineItem>) {
    if (!invoice) return;
    patch({ lineItems: invoice.lineItems.map((li, idx) => (idx === i ? { ...li, ...p } : li)) });
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* ---------- Left: prompt + editor ---------- */}
      <section className="no-print space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-2xl font-bold text-navy">Describe the work</h1>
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
          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        </div>

        {/* Business profile */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="font-semibold text-navy">
            Your business profile{" "}
            <span className="text-xs font-normal text-slate-400">(saved in this browser)</span>
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Business name</label>
              <input className={inputCls} value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input className={inputCls} value={profile.email} onChange={(e) => updateProfile({ email: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Address / tax ID</label>
              <textarea
                rows={2}
                className={inputCls}
                value={profile.address}
                onChange={(e) => updateProfile({ address: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Editor */}
        {invoice && (
          <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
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

            <div className="grid gap-3 sm:grid-cols-4">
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
              <div className="mb-1 grid grid-cols-[1fr_4.5rem_6rem_2rem] gap-2 text-xs font-medium text-slate-500">
                <span>Description</span>
                <span>Qty</span>
                <span>Unit price</span>
                <span />
              </div>
              <div className="space-y-2">
                {invoice.lineItems.map((li, i) => (
                  <div key={i} className="grid grid-cols-[1fr_4.5rem_6rem_2rem] gap-2">
                    <input
                      className={inputCls}
                      value={li.description}
                      onChange={(e) => patchItem(i, { description: e.target.value })}
                    />
                    <input
                      type="number"
                      step="any"
                      className={inputCls}
                      value={li.quantity}
                      onChange={(e) => patchItem(i, { quantity: Number(e.target.value) })}
                    />
                    <input
                      type="number"
                      step="any"
                      className={inputCls}
                      value={li.unitPrice}
                      onChange={(e) => patchItem(i, { unitPrice: Number(e.target.value) })}
                    />
                    <button
                      type="button"
                      aria-label="Remove line item"
                      disabled={invoice.lineItems.length === 1}
                      onClick={() => patch({ lineItems: invoice.lineItems.filter((_, idx) => idx !== i) })}
                      className="rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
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
                className="mt-2 text-sm font-medium text-brand hover:underline"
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
      <section className="lg:sticky lg:top-24 lg:self-start">
        {invoice ? (
          <>
            <div className="no-print mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-navy">Preview</h2>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy/90"
              >
                Download PDF / Print
              </button>
            </div>
            <InvoicePreview invoice={invoice} />
          </>
        ) : (
          <div className="no-print grid min-h-[28rem] place-items-center rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center text-slate-400">
            <div>
              <div className="text-4xl">🧾</div>
              <p className="mt-3 font-medium text-slate-500">Your invoice will appear here</p>
              <p className="mt-1 text-sm">Describe the work on the left and press Generate.</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function InvoicePreview({ invoice }: { invoice: Invoice }) {
  const t = computeTotals(invoice);
  const money = (n: number) => formatMoney(n, invoice.currency);

  return (
    <article className="print-area rounded-2xl bg-white p-8 text-sm text-slate-700 shadow-lg ring-1 ring-slate-200 sm:p-10">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-brand pb-6">
        <div>
          <div className="text-xl font-bold text-navy">{invoice.from.name || "Your Business"}</div>
          {invoice.from.email && <div className="text-slate-500">{invoice.from.email}</div>}
          {invoice.from.address && <div className="whitespace-pre-line text-slate-500">{invoice.from.address}</div>}
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold tracking-tight text-brand">INVOICE</div>
          <div className="mt-1 font-mono text-xs text-slate-500">{invoice.number}</div>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Bill to</div>
          <div className="mt-1 font-semibold text-navy">{invoice.client.name || "Client"}</div>
          {invoice.client.email && <div className="text-slate-500">{invoice.client.email}</div>}
          {invoice.client.address && <div className="whitespace-pre-line text-slate-500">{invoice.client.address}</div>}
        </div>
        <div className="space-y-1 text-right">
          <div>
            <span className="text-slate-400">Issued: </span>
            <span className="font-medium text-navy">{formatDate(invoice.issueDate)}</span>
          </div>
          <div>
            <span className="text-slate-400">Due: </span>
            <span className="font-medium text-navy">{formatDate(invoice.dueDate)}</span>
          </div>
        </div>
      </div>

      <table className="mt-8 w-full border-collapse">
        <thead>
          <tr className="bg-navy text-left text-xs uppercase tracking-wide text-white">
            <th className="px-3 py-2 font-semibold">Description</th>
            <th className="px-3 py-2 text-right font-semibold">Qty</th>
            <th className="px-3 py-2 text-right font-semibold">Unit price</th>
            <th className="px-3 py-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lineItems.map((li, i) => (
            <tr key={i} className="border-b border-slate-100 even:bg-brand-soft/40">
              <td className="px-3 py-2.5">{li.description || "—"}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{li.quantity}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{money(li.unitPrice)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{money(li.quantity * li.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 ml-auto w-full max-w-64 space-y-1.5 tabular-nums">
        <Row label="Subtotal" value={money(t.subtotal)} />
        {t.discount > 0 && <Row label="Discount" value={`− ${money(t.discount)}`} />}
        {invoice.taxRate > 0 && <Row label={`Tax (${invoice.taxRate}%)`} value={money(t.tax)} />}
        <div className="flex justify-between border-t-2 border-navy pt-2 text-base font-bold text-navy">
          <span>Total due</span>
          <span>{money(t.total)}</span>
        </div>
      </div>

      {invoice.notes && (
        <div className="mt-8 rounded-lg bg-slate-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Notes</div>
          <p className="mt-1 whitespace-pre-line">{invoice.notes}</p>
        </div>
      )}
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span>{value}</span>
    </div>
  );
}
