import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark, Sparkle } from "@/components/Logo";

/** Building blocks for blog articles. Styling lives in the .prose-blog rules in globals.css. */

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="lead">{children}</p>;
}

/** Section heading with an anchor id, so it can be linked to and listed in the contents. */
export function H2({ children, id }: { children: string; id?: string }) {
  const anchor = id ?? slugify(children);
  return (
    <h2 id={anchor}>
      <a href={`#${anchor}`}>{children}</a>
    </h2>
  );
}

export function Callout({
  title,
  children,
  tone = "tip",
}: {
  title?: string;
  children: ReactNode;
  tone?: "tip" | "note" | "warn";
}) {
  const styles = {
    tip: "border-accent/30 bg-accent-soft",
    note: "border-brand/20 bg-brand-soft",
    warn: "border-amber-300 bg-amber-50",
  }[tone];
  return (
    <aside className={`callout not-prose my-6 rounded-xl border p-4 text-[15px] leading-7 text-slate-700 ${styles}`}>
      {title && <p className="mb-1 font-semibold text-navy">{title}</p>}
      {children}
    </aside>
  );
}

/** A small rendered invoice, used as a worked example. */
export function ExampleInvoice({
  from,
  to,
  number,
  issued,
  due,
  lines,
  currency = "USD",
  taxLabel,
  taxRate,
  notes,
}: {
  from: string;
  to: string;
  number: string;
  issued: string;
  due: string;
  lines: { desc: string; qty: number; rate: number }[];
  currency?: "USD" | "EUR";
  taxLabel?: string;
  taxRate?: number;
  notes?: string;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat(currency === "EUR" ? "en-IE" : "en-US", { style: "currency", currency }).format(n);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.rate, 0);
  const tax = taxRate ? (subtotal * taxRate) / 100 : 0;
  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm shadow-lg shadow-brand/5">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-400">From</div>
          <div className="font-semibold text-navy">{from}</div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-brand">INVOICE</div>
          <div className="font-mono text-xs text-slate-500">{number}</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 px-5 py-4 text-slate-600">
        <div>
          <div className="text-xs text-slate-400">Bill to</div>
          <div className="font-medium text-navy">{to}</div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Issued</div>
          <div>{issued}</div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Due</div>
          <div>{due}</div>
        </div>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-y border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="px-5 py-2 font-medium">Description</th>
            <th className="px-2 py-2 text-right font-medium">Qty</th>
            <th className="px-2 py-2 text-right font-medium">Rate</th>
            <th className="px-5 py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 text-slate-700">
          {lines.map((l) => (
            <tr key={l.desc}>
              <td className="px-5 py-2.5">{l.desc}</td>
              <td className="px-2 py-2.5 text-right tabular-nums">{l.qty}</td>
              <td className="px-2 py-2.5 text-right tabular-nums">{fmt(l.rate)}</td>
              <td className="px-5 py-2.5 text-right tabular-nums">{fmt(l.qty * l.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="space-y-1 border-t border-slate-100 px-5 py-4 text-slate-600">
        {taxRate !== undefined && (
          <>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>
                {taxLabel ?? "Tax"} ({taxRate}%)
              </span>
              <span className="tabular-nums">{fmt(tax)}</span>
            </div>
          </>
        )}
        <div className="flex justify-between pt-1 text-base font-bold text-navy">
          <span>Total due</span>
          <span className="tabular-nums">{fmt(subtotal + tax)}</span>
        </div>
      </div>
      {notes && <figcaption className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">{notes}</figcaption>}
    </figure>
  );
}

/** Mid-article call to action. */
export function TryIt({ children }: { children?: ReactNode }) {
  return (
    <aside className="not-prose my-10 flex flex-col items-start gap-4 rounded-2xl bg-navy p-6 text-white sm:flex-row sm:items-center">
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-white">
        <LogoMark className="h-9 w-auto" />
      </div>
      <div className="flex-1">
        <p className="flex items-center gap-1.5 font-semibold">
          <Sparkle className="h-4 w-4 text-accent" /> Skip the template
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-300">
          {children ??
            "Describe the work in one sentence and prompt2invoice drafts the whole invoice: line items, tax, currency and terms."}
        </p>
      </div>
      <Link
        href="/signup?next=%2Fcreate"
        className="shrink-0 rounded-full bg-brand px-5 py-2.5 text-sm font-medium transition hover:-translate-y-0.5 hover:bg-brand-dark"
      >
        Try it free
      </Link>
    </aside>
  );
}
