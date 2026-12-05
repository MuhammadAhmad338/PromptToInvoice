import { z } from "zod";

export const CURRENCIES = ["USD", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];

/**
 * The API validates invoices with the same schema (PromptToInvoice-Backend repo,
 * src/shared/invoice.ts): change both together.
 *
 * What the AI fills in. Totals are deliberately NOT part of this schema:
 * we compute them in code so the math is always exact.
 */
export const InvoiceDraftSchema = z.object({
  client: z.object({
    name: z.string().describe("Client or company being billed"),
    email: z.string().nullable(),
    address: z.string().nullable(),
  }),
  currency: z.enum(CURRENCIES),
  issueDate: z.string().describe("ISO date, YYYY-MM-DD"),
  dueDate: z.string().describe("ISO date, YYYY-MM-DD"),
  lineItems: z
    .array(
      z.object({
        description: z.string(),
        quantity: z.number(),
        unitPrice: z
          .number()
          .describe("Price per unit, in the invoice currency"),
      }),
    )
    .describe("At least one line item"),
  taxRate: z
    .number()
    .describe("Tax percentage, e.g. 20 for 20%. 0 if none was mentioned."),
  discount: z
    .number()
    .describe("Flat discount amount in the invoice currency. 0 if none."),
  notes: z
    .string()
    .nullable()
    .describe("Payment terms or a short thank-you note"),
});

export type InvoiceDraft = z.infer<typeof InvoiceDraftSchema>;
export type LineItem = InvoiceDraft["lineItems"][number];

export type BusinessProfile = {
  name: string;
  email: string;
  address: string;
};

export const TEMPLATES = [
  { id: "classic", name: "Classic" },
  { id: "modern", name: "Modern" },
  { id: "minimal", name: "Minimal" },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];

/** Branded templates are a Professional+ feature; Starter always renders DEFAULT_BRANDING. */
export type Branding = {
  template: TemplateId;
  /** Accent color, #rrggbb */
  color: string;
  /** Logo as a data: URL, kept small enough for localStorage */
  logo: string | null;
};

export const DEFAULT_BRANDING: Branding = { template: "classic", color: "#3b6fe0", logo: null };

export type Invoice = InvoiceDraft & {
  number: string;
  from: BusinessProfile;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeTotals(
  inv: Pick<Invoice, "lineItems" | "taxRate" | "discount">,
) {
  const subtotal = round2(
    inv.lineItems.reduce(
      (sum, li) => sum + (li.quantity || 0) * (li.unitPrice || 0),
      0,
    ),
  );
  const discount = round2(Math.min(Math.max(inv.discount || 0, 0), subtotal));
  const taxable = subtotal - discount;
  const tax = round2((taxable * (inv.taxRate || 0)) / 100);
  return { subtotal, discount, tax, total: round2(taxable + tax) };
}

export function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat(currency === "EUR" ? "de-DE" : "en-US", {
    style: "currency",
    currency,
  }).format(amount || 0);
}

/** Sum of totals per currency, never mixing currencies. */
export function sumByCurrency(items: { currency: Currency; amount: number }[]) {
  const out: Partial<Record<Currency, number>> = {};
  for (const { currency, amount } of items) out[currency] = round2((out[currency] ?? 0) + amount);
  return out;
}

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function newInvoiceNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `INV-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}
