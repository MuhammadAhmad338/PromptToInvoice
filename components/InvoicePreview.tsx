import {
  computeTotals,
  DEFAULT_BRANDING,
  formatDate,
  formatMoney,
  type Branding,
  type Invoice,
} from "@/lib/invoice";

/** Renders an invoice in one of the branded templates. Pass DEFAULT_BRANDING for Starter. */
export default function InvoicePreview({
  invoice,
  branding = DEFAULT_BRANDING,
}: {
  invoice: Invoice;
  branding?: Branding;
}) {
  const t = computeTotals(invoice);
  const money = (n: number) => formatMoney(n, invoice.currency);
  const accent = /^#[0-9a-f]{6}$/i.test(branding.color) ? branding.color : DEFAULT_BRANDING.color;
  const tpl = branding.template;

  const logo = branding.logo && (
    // eslint-disable-next-line @next/next/no-img-element -- user-uploaded data: URL
    <img src={branding.logo} alt="" className="mb-3 max-h-14 max-w-40 object-contain" />
  );

  const fromBlock = (light = false) => (
    <div>
      {logo}
      <div className={`text-xl font-bold ${light ? "text-white" : "text-navy"}`}>
        {invoice.from.name || "Your Business"}
      </div>
      {invoice.from.email && <div className={light ? "text-white/80" : "text-slate-500"}>{invoice.from.email}</div>}
      {invoice.from.address && (
        <div className={`whitespace-pre-line ${light ? "text-white/80" : "text-slate-500"}`}>{invoice.from.address}</div>
      )}
    </div>
  );

  const titleBlock = (light = false) => (
    <div className="text-right">
      <div
        className={`font-bold tracking-tight ${tpl === "minimal" ? "text-2xl font-light uppercase tracking-[0.3em]" : "text-3xl"}`}
        style={{ color: light ? "#fff" : tpl === "minimal" ? undefined : accent }}
      >
        Invoice
      </div>
      <div className={`mt-1 font-mono text-xs ${light ? "text-white/80" : "text-slate-500"}`}>{invoice.number}</div>
    </div>
  );

  return (
    <article className="print-area overflow-hidden rounded-2xl bg-white text-sm text-slate-700 shadow-lg ring-1 ring-slate-200">
      {tpl === "modern" ? (
        <header
          className="flex flex-wrap items-start justify-between gap-6 p-8 sm:px-10"
          style={{ backgroundColor: accent, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
        >
          {fromBlock(true)}
          {titleBlock(true)}
        </header>
      ) : (
        <header
          className={`mx-8 flex flex-wrap items-start justify-between gap-6 pt-8 pb-6 sm:mx-10 sm:pt-10 ${
            tpl === "minimal" ? "border-b border-slate-200" : "border-b-2"
          }`}
          style={tpl === "classic" ? { borderColor: accent } : undefined}
        >
          {fromBlock()}
          {titleBlock()}
        </header>
      )}

      <div className="p-8 pt-6 sm:px-10 sm:pb-10">
        <div className="grid grid-cols-2 gap-6">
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
            <tr
              className={`text-left text-xs uppercase tracking-wide ${
                tpl === "minimal" ? "border-b border-slate-300 text-slate-500" : "text-white"
              }`}
              style={
                tpl === "minimal"
                  ? undefined
                  : {
                      backgroundColor: tpl === "modern" ? accent : "#1e2a44",
                      printColorAdjust: "exact",
                      WebkitPrintColorAdjust: "exact",
                    }
              }
            >
              <th className="px-3 py-2 font-semibold">Description</th>
              <th className="px-3 py-2 text-right font-semibold">Qty</th>
              <th className="px-3 py-2 text-right font-semibold">Unit price</th>
              <th className="px-3 py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((li, i) => (
              <tr
                key={i}
                className="border-b border-slate-100"
                style={
                  tpl === "classic" && i % 2 === 1
                    ? { backgroundColor: `${accent}0f`, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }
                    : undefined
                }
              >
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
          <div
            className="flex justify-between border-t-2 pt-2 text-base font-bold"
            style={{ borderColor: tpl === "classic" ? "#1e2a44" : accent, color: tpl === "classic" ? "#1e2a44" : accent }}
          >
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
      </div>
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
