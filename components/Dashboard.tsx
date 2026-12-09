"use client";

import Link from "next/link";
import { useAccount } from "@/lib/useAccount";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  CURRENCIES,
  formatDate,
  formatMoney,
  sumByCurrency,
  type Currency,
} from "@/lib/invoice";
import {
  invoiceTotal,
  useInvoices,
  useProfiles,
  type InvoiceStatus,
  type SavedInvoice,
} from "@/lib/store";

const card = "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysBetween(fromISO: string, toISO: string) {
  return Math.round(
    (Date.parse(`${toISO}T00:00:00`) - Date.parse(`${fromISO}T00:00:00`)) /
      86_400_000,
  );
}

const isOverdue = (s: SavedInvoice, today: string) =>
  s.status !== "paid" && s.invoice.dueDate < today;

const RANGES = [
  { id: "30", label: "30 days", days: 30 },
  { id: "90", label: "90 days", days: 90 },
  { id: "365", label: "12 months", days: 365 },
  { id: "all", label: "All time", days: null },
] as const;
type RangeId = (typeof RANGES)[number]["id"];

const noopSubscribe = () => () => {};

/** Reads the clock and the account's saved data, so it renders after hydration. */
export default function Dashboard() {
  const today = useSyncExternalStore(noopSubscribe, todayISO, () => null);
  if (!today) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
        <p className="mt-4 text-sm text-slate-400">Loading…</p>
      </main>
    );
  }
  return <DashboardContent today={today} />;
}

function DashboardContent({ today }: { today: string }) {
  const { account, loaded } = useAccount();
  const ent = account.entitlements;
  const { invoices, setStatus, remove, loaded: dataLoaded } = useInvoices();
  const { profiles } = useProfiles(ent.maxProfiles);

  const usedCurrencies = CURRENCIES.filter((c) =>
    invoices.some((s) => s.invoice.currency === c),
  );
  const [currencyPick, setCurrency] = useState<Currency | null>(null);
  const currency = currencyPick ?? usedCurrencies[0] ?? "USD";
  const [profileId, setProfileId] = useState("all");
  const [range, setRange] = useState<RangeId>("all");

  // Advanced filters only apply on Business; other plans see everything.
  const filtered = useMemo(() => {
    if (!ent.advancedReporting) return invoices;
    const days = RANGES.find((r) => r.id === range)?.days ?? null;
    return invoices.filter(
      (s) =>
        (profileId === "all" || s.profileId === profileId) &&
        (days === null || daysBetween(s.invoice.issueDate, today) <= days),
    );
  }, [invoices, ent.advancedReporting, profileId, range, today]);

  if (!dataLoaded) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
        <p className="mt-4 text-sm text-slate-400">Loading your invoices…</p>
      </main>
    );
  }

  const inCurrency = filtered.filter((s) => s.invoice.currency === currency);
  const money = (n: number) => formatMoney(n, currency);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            {account.planName} plan · invoices saved to your account
          </p>
        </div>
        <Link
          href="/create"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New invoice
        </Link>
      </div>

      {/* Filters: one row above the charts */}
      {invoices.length > 0 && (ent.analytics || ent.advancedReporting) && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {usedCurrencies.length > 1 && (
            <Segmented
              options={usedCurrencies.map((c) => ({ id: c, label: c }))}
              value={currency}
              onChange={(c) => setCurrency(c as Currency)}
              label="Currency"
            />
          )}
          {ent.advancedReporting && (
            <>
              <Segmented
                options={[...RANGES]}
                value={range}
                onChange={(r) => setRange(r as RangeId)}
                label="Date range"
              />
              {profiles.length > 1 && (
                <select
                  value={profileId}
                  onChange={(e) => setProfileId(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-navy"
                  aria-label="Business profile"
                >
                  <option value="all">All profiles</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name || "Untitled profile"}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => downloadCsv(filtered, profiles)}
                className="ml-auto rounded-full border border-slate-200 bg-white px-4 py-1.5 font-medium text-navy hover:bg-slate-50"
              >
                Export CSV
              </button>
            </>
          )}
        </div>
      )}

      {loaded && !ent.analytics ? (
        <Locked
          plan="Professional"
          title="Dashboard analytics"
          body="See what you’ve billed, what’s outstanding and overdue, monthly trends and your top clients."
        />
      ) : (
        ent.analytics && (
          <Analytics invoices={inCurrency} money={money} today={today} />
        )
      )}

      {loaded && ent.analytics && !ent.advancedReporting && (
        <Locked
          plan="Business"
          title="Advanced reporting"
          body="Aging report, revenue by client and profile, date-range filters and CSV export."
        />
      )}
      {ent.advancedReporting && (
        <AdvancedReports
          invoices={inCurrency}
          money={money}
          today={today}
          profiles={profiles}
        />
      )}

      <InvoiceList
        invoices={filtered}
        today={today}
        setStatus={setStatus}
        remove={remove}
      />
    </main>
  );
}

// ---------- Professional: analytics ----------

function Analytics({
  invoices,
  money,
  today,
}: {
  invoices: SavedInvoice[];
  money: (n: number) => string;
  today: string;
}) {
  const month = today.slice(0, 7);
  const sum = (list: SavedInvoice[]) =>
    list.reduce((a, s) => a + invoiceTotal(s), 0);
  const unpaid = invoices.filter((s) => s.status !== "paid");
  const overdue = unpaid.filter((s) => isOverdue(s, today));
  const thisMonth = invoices.filter((s) =>
    s.invoice.issueDate.startsWith(month),
  );
  const paidThisMonth = invoices.filter((s) => s.paidAt?.startsWith(month));

  // Last 6 months, billed by issue date.
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(`${month}-01T00:00:00`);
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: d.toLocaleDateString("en-US", { month: "short" }),
      value: sum(invoices.filter((s) => s.invoice.issueDate.startsWith(key))),
    };
  });
  const max = Math.max(...months.map((m) => m.value), 1);

  const clients = topClients(invoices).slice(0, 5);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat
          label="Billed this month"
          value={money(sum(thisMonth))}
          sub={`${thisMonth.length} invoices`}
        />
        <Stat
          label="Collected this month"
          value={money(sum(paidThisMonth))}
          sub={`${paidThisMonth.length} paid`}
        />
        <Stat
          label="Outstanding"
          value={money(sum(unpaid))}
          sub={`${unpaid.length} unpaid`}
        />
        <Stat
          label="Overdue"
          value={money(sum(overdue))}
          sub={`${overdue.length} past due`}
          alert={overdue.length > 0}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className={card}>
          <h2 className="font-semibold text-navy">Billed per month</h2>
          <div
            className="mt-6 flex h-40 items-end gap-2 border-b border-slate-200 sm:h-48 sm:gap-3"
            role="list"
          >
            {months.map((m) => (
              <div
                key={m.key}
                role="listitem"
                className="group relative flex h-full flex-1 flex-col justify-end"
              >
                <div
                  className="w-full rounded-t bg-brand transition-opacity group-hover:opacity-80"
                  style={{
                    height: `${(m.value / max) * 100}%`,
                    minHeight: m.value > 0 ? 4 : 0,
                  }}
                  aria-label={`${m.label}: ${money(m.value)}`}
                />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-navy px-2 py-1 text-xs text-white group-hover:block">
                  {m.label}: {money(m.value)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2 text-center text-xs text-slate-500 sm:gap-3">
            {months.map((m) => (
              <div key={m.key} className="flex-1">
                {m.label}
              </div>
            ))}
          </div>
        </section>

        <section className={card}>
          <h2 className="font-semibold text-navy">Top clients</h2>
          {clients.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No invoices yet.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {clients.map((c) => (
                <li key={c.name} className="flex justify-between gap-3">
                  <span className="truncate text-slate-700">{c.name}</span>
                  <span className="font-medium tabular-nums text-navy">
                    {money(c.billed)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function topClients(invoices: SavedInvoice[]) {
  const map = new Map<
    string,
    { name: string; billed: number; paid: number; count: number }
  >();
  for (const s of invoices) {
    const name = s.invoice.client.name || "Client";
    const row = map.get(name) ?? { name, billed: 0, paid: 0, count: 0 };
    const total = invoiceTotal(s);
    row.billed += total;
    row.count += 1;
    if (s.status === "paid") row.paid += total;
    map.set(name, row);
  }
  return [...map.values()].sort((a, b) => b.billed - a.billed);
}

// ---------- Business: advanced reporting ----------

const AGING = [
  { label: "Not yet due", test: (d: number) => d <= 0 },
  { label: "1–30 days overdue", test: (d: number) => d >= 1 && d <= 30 },
  { label: "31–60 days overdue", test: (d: number) => d >= 31 && d <= 60 },
  { label: "61–90 days overdue", test: (d: number) => d >= 61 && d <= 90 },
  { label: "90+ days overdue", test: (d: number) => d > 90 },
];

function AdvancedReports({
  invoices,
  money,
  today,
  profiles,
}: {
  invoices: SavedInvoice[];
  money: (n: number) => string;
  today: string;
  profiles: { id: string; name: string }[];
}) {
  const unpaid = invoices.filter((s) => s.status !== "paid");
  const aging = AGING.map((b) => {
    const list = unpaid.filter((s) =>
      b.test(daysBetween(s.invoice.dueDate, today)),
    );
    return {
      label: b.label,
      count: list.length,
      total: list.reduce((a, s) => a + invoiceTotal(s), 0),
    };
  });

  const paid = invoices.filter((s) => s.status === "paid" && s.paidAt);
  const avgDaysToPay = paid.length
    ? Math.round(
        paid.reduce(
          (a, s) =>
            a + daysBetween(s.invoice.issueDate, s.paidAt!.slice(0, 10)),
          0,
        ) / paid.length,
      )
    : null;

  const byProfile = profiles
    .map((p) => {
      const list = invoices.filter((s) => s.profileId === p.id);
      return {
        name: p.name || "Untitled profile",
        count: list.length,
        total: list.reduce((a, s) => a + invoiceTotal(s), 0),
      };
    })
    .filter((r) => r.count > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={card}>
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold text-navy">Receivables aging</h2>
          <span className="text-xs text-slate-500">
            Avg. time to pay:{" "}
            {avgDaysToPay === null ? "—" : `${avgDaysToPay} days`}
          </span>
        </div>
        <Table
          head={["Bucket", "Invoices", "Amount"]}
          rows={aging.map((a) => [a.label, a.count, money(a.total)])}
        />
      </section>

      <section className={card}>
        <h2 className="font-semibold text-navy">Revenue by client</h2>
        <Table
          head={["Client", "Invoices", "Billed", "Collected"]}
          rows={topClients(invoices).map((c) => [
            c.name,
            c.count,
            money(c.billed),
            money(c.paid),
          ])}
          empty="No invoices in this range."
        />
      </section>

      {byProfile.length > 1 && (
        <section className={`${card} lg:col-span-2`}>
          <h2 className="font-semibold text-navy">
            Revenue by business profile
          </h2>
          <Table
            head={["Profile", "Invoices", "Billed"]}
            rows={byProfile.map((r) => [r.name, r.count, money(r.total)])}
          />
        </section>
      )}
    </div>
  );
}

function downloadCsv(
  invoices: SavedInvoice[],
  profiles: { id: string; name: string }[],
) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const head = [
    "Invoice",
    "Profile",
    "Client",
    "Client email",
    "Issued",
    "Due",
    "Status",
    "Paid on",
    "Currency",
    "Total",
  ];
  const rows = invoices.map((s) => [
    s.invoice.number,
    profiles.find((p) => p.id === s.profileId)?.name ?? "",
    s.invoice.client.name,
    s.invoice.client.email ?? "",
    s.invoice.issueDate,
    s.invoice.dueDate,
    s.status,
    s.paidAt?.slice(0, 10) ?? "",
    s.invoice.currency,
    invoiceTotal(s).toFixed(2),
  ]);
  const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `invoices-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ---------- All plans: invoice list ----------

const STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
};

function InvoiceList({
  invoices,
  today,
  setStatus,
  remove,
}: {
  invoices: SavedInvoice[];
  today: string;
  setStatus: (id: string, s: InvoiceStatus) => void;
  remove: (id: string) => void;
}) {
  const totals = sumByCurrency(
    invoices.map((s) => ({
      currency: s.invoice.currency,
      amount: invoiceTotal(s),
    })),
  );

  return (
    <section className={card}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold text-navy">Invoices</h2>
        <span className="text-sm text-slate-500">
          {invoices.length} total
          {Object.entries(totals).map(
            ([c, v]) => ` · ${formatMoney(v, c as Currency)}`,
          )}
        </span>
      </div>
      {invoices.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center">
          <div
            className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"
            aria-hidden
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M9 13h6M9 17h4" />
            </svg>
          </div>
          <h3 className="mt-4 font-semibold text-navy">No invoices yet</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Describe your work in a sentence and AI drafts the invoice. Save it
            and it shows up here, ready to track until it’s paid.
          </p>
          <Link
            href="/create"
            className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Create your first invoice
          </Link>
        </div>
      ) : (
        <>
          {/* Phones: one card per invoice */}
          <ul className="mt-4 divide-y divide-slate-100 md:hidden">
            {invoices.map((s) => (
              <li key={s.id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/create?invoice=${s.id}`} className="min-w-0">
                    <div className="truncate font-medium text-navy">
                      {s.invoice.client.name || "Client"}
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                      {s.invoice.number}
                    </div>
                  </Link>
                  <div className="shrink-0 text-right font-semibold tabular-nums text-navy">
                    {formatMoney(invoiceTotal(s), s.invoice.currency)}
                  </div>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Due {formatDate(s.invoice.dueDate)}
                  {isOverdue(s, today) && (
                    <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 font-medium text-red-700">
                      ⚠ Overdue
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <select
                    value={s.status}
                    onChange={(e) =>
                      setStatus(s.id, e.target.value as InvoiceStatus)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-navy"
                    aria-label={`Status of ${s.invoice.number}`}
                  >
                    {Object.entries(STATUS_LABEL).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <Link
                    href={`/create?invoice=${s.id}`}
                    className="ml-auto rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-brand"
                  >
                    Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Delete invoice ${s.invoice.number}?`))
                        remove(s.id);
                    }}
                    className="rounded-full px-3 py-1.5 text-sm text-slate-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[40rem] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3 font-medium">Invoice</th>
                  <th className="py-2 pr-3 font-medium">Client</th>
                  <th className="py-2 pr-3 font-medium">Issued</th>
                  <th className="py-2 pr-3 font-medium">Due</th>
                  <th className="py-2 pr-3 text-right font-medium">Total</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {invoices.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-600">
                      {s.invoice.number}
                    </td>
                    <td className="py-2.5 pr-3 text-navy">
                      {s.invoice.client.name || "Client"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {formatDate(s.invoice.issueDate)}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {formatDate(s.invoice.dueDate)}
                      {isOverdue(s, today) && (
                        <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-xs font-medium text-red-700">
                          ⚠ Overdue
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-navy">
                      {formatMoney(invoiceTotal(s), s.invoice.currency)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <select
                        value={s.status}
                        onChange={(e) =>
                          setStatus(s.id, e.target.value as InvoiceStatus)
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-navy"
                        aria-label={`Status of ${s.invoice.number}`}
                      >
                        {Object.entries(STATUS_LABEL).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-right">
                      <Link
                        href={`/create?invoice=${s.id}`}
                        className="font-medium text-brand hover:underline"
                      >
                        Open
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete invoice ${s.invoice.number}?`))
                            remove(s.id);
                        }}
                        className="ml-3 text-slate-400 hover:text-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

// ---------- small pieces ----------

function Stat({
  label,
  value,
  sub,
  alert,
}: {
  label: string;
  value: string;
  sub: string;
  alert?: boolean;
}) {
  return (
    <div className={card}>
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-2 text-lg font-bold break-words tabular-nums text-navy sm:text-2xl">
        {value}
      </div>
      <div
        className={`mt-1 text-xs ${alert ? "font-medium text-red-700" : "text-slate-500"}`}
      >
        {alert && "⚠ "}
        {sub}
      </div>
    </div>
  );
}

function Table({
  head,
  rows,
  empty,
}: {
  head: string[];
  rows: (string | number)[][];
  empty?: string;
}) {
  if (rows.length === 0)
    return (
      <p className="mt-4 text-sm text-slate-400">
        {empty ?? "Nothing to show."}
      </p>
    );
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            {head.map((h, i) => (
              <th
                key={h}
                className={`py-2 font-medium ${i > 0 ? "text-right" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className="border-b border-slate-100">
              {r.map((cell, i) => (
                <td
                  key={i}
                  className={`py-2 ${i > 0 ? "text-right tabular-nums text-navy" : "text-slate-700"}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Segmented({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg bg-slate-100 p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`rounded-md px-3 py-1 ${value === o.id ? "bg-white font-medium text-navy shadow-sm" : "text-slate-500"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Locked({
  plan,
  title,
  body,
}: {
  plan: string;
  title: string;
  body: string;
}) {
  return (
    <section
      className={`${card} flex flex-wrap items-center justify-between gap-4 border-dashed`}
    >
      <div>
        <h2 className="font-semibold text-navy">
          🔒 {title}{" "}
          <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">
            {plan}
          </span>
        </h2>
        <p className="mt-1 max-w-xl text-sm text-slate-500">{body}</p>
      </div>
      <form action="/api/checkout" method="post">
        <input type="hidden" name="plan" value={plan.toLowerCase()} />
        <button
          type="submit"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Upgrade to {plan}
        </button>
      </form>
    </section>
  );
}
