import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { CURRENCIES, InvoiceDraftSchema } from "@/lib/invoice";
import { getCurrentAccount, incrementUsage, readUsage } from "@/lib/session";

const client = new Anthropic();

const SYSTEM_PROMPT = `You turn a freelancer's or small business's plain-language description of work into a structured invoice draft.

Guidelines:
- Split the work into clear, professional line items. Rewrite casual wording into concise invoice descriptions (e.g. "fixed their wordpress site" -> "WordPress site maintenance and bug fixes").
- Hourly work: quantity = hours, unitPrice = hourly rate. Fixed-price work: quantity = 1.
- Use the currency the user mentions ($ / USD -> USD, € / EUR -> EUR). If none is mentioned, use the default currency provided.
- Dates: issueDate defaults to today. Resolve relative terms like "due in 30 days", "net 15" or "end of month" against today's date. If no due date is given, use 14 days after issueDate.
- taxRate is a percentage (VAT 20% -> 20). Use 0 if tax isn't mentioned; never invent a tax rate.
- discount is a flat amount; convert a percentage discount into an amount based on the subtotal. Use 0 if none.
- Use null for any client email or address that wasn't provided. Never invent contact details.
- notes: short payment terms or a thank-you line, based on what the user said. Use null if nothing fits.
- If the client's name isn't given, use "Client".`;

const RequestSchema = z.object({
  prompt: z.string().trim().min(3).max(4000),
  defaultCurrency: z.enum(CURRENCIES).default("USD"),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function POST(request: Request) {
  const body = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json(
      { error: "Please describe the work you want to invoice." },
      { status: 400 },
    );
  }
  const { prompt, defaultCurrency, today } = body.data;

  // Starter has a monthly AI quota; paid plans are unlimited.
  const [account, usage] = await Promise.all([getCurrentAccount(), readUsage()]);
  const limit = account.entitlements.monthlyInvoiceLimit;
  if (limit !== null && usage.used >= limit) {
    return Response.json(
      {
        error: `You've used all ${limit} AI invoices included in Starter this month. Upgrade to Professional for unlimited invoices.`,
        code: "limit_reached",
        usage: { used: usage.used, limit },
      },
      { status: 402 },
    );
  }

  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: {
        effort: "low",
        format: betaZodOutputFormat(InvoiceDraftSchema),
      },
      // If the model declines, the API retries on a fallback model automatically.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Today's date: ${today}\nDefault currency: ${defaultCurrency}\n\nWork description:\n${prompt}`,
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return Response.json(
        {
          error:
            "This request couldn't be turned into an invoice. Try rephrasing it.",
        },
        { status: 422 },
      );
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      return Response.json(
        { error: "The AI response was incomplete. Please try again." },
        { status: 502 },
      );
    }

    const draft = response.parsed_output;
    if (draft.lineItems.length === 0) {
      draft.lineItems.push({
        description: "Services rendered",
        quantity: 1,
        unitPrice: 0,
      });
    }
    // Only successful generations count toward the quota.
    const used = limit !== null ? await incrementUsage() : usage.used;
    return Response.json({ draft, usage: { used, limit } });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Anthropic auth failed:", error.message);
      return Response.json(
        {
          error:
            "AI service is not configured. Set ANTHROPIC_API_KEY in .env.local.",
        },
        { status: 500 },
      );
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json(
        { error: "Too many requests. Please wait a moment and retry." },
        { status: 429 },
      );
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${error.status}:`, error.message);
      const detail =
        process.env.NODE_ENV !== "production" ? ` (${error.status}: ${error.message})` : "";
      return Response.json(
        { error: `The AI service returned an error. Please try again.${detail}` },
        { status: 502 },
      );
    }
    console.error("Invoice generation failed:", error);
    const hint =
      process.env.NODE_ENV !== "production"
        ? " (Dev hint: is ANTHROPIC_API_KEY set in .env.local? Check the server log.)"
        : "";
    return Response.json(
      { error: `Something went wrong generating the invoice.${hint}` },
      { status: 500 },
    );
  }
}
