import "server-only";
import Stripe from "stripe";
import { getPlan, isPaidPlanId, PLANS, type PaidPlanId, type PlanId } from "@/lib/plans";

let _stripe: Stripe | null = null;

/** Lazily created so builds work without keys present. */
export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new StripeNotConfiguredError();
  }
  _stripe ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return _stripe;
}

export class StripeNotConfiguredError extends Error {
  constructor() {
    super("STRIPE_SECRET_KEY is not set. Add it to .env.local.");
  }
}

function envPriceId(planId: PaidPlanId): string | undefined {
  return (
    (planId === "professional"
      ? process.env.STRIPE_PRICE_PROFESSIONAL
      : process.env.STRIPE_PRICE_BUSINESS) || undefined
  );
}

/**
 * One stable Product per plan (id `pti_professional` / `pti_business`), created on first use.
 * Using a fixed product instead of throwaway inline products lets plan changes and the
 * Customer Portal recognize which plan a subscription is on.
 */
async function ensurePlanProduct(planId: PaidPlanId): Promise<string> {
  const stripe = getStripe();
  const id = `pti_${planId}`;
  try {
    await stripe.products.retrieve(id);
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeInvalidRequestError) || error.statusCode !== 404) {
      throw error;
    }
    await stripe.products.create({
      id,
      name: `PromptToInvoice ${getPlan(planId)!.name}`,
      metadata: { pti_plan: planId },
    });
  }
  return id;
}

async function inlinePriceData(planId: PaidPlanId) {
  const plan = getPlan(planId)!;
  return {
    currency: "usd",
    unit_amount: plan.amount!,
    recurring: { interval: "month" as const },
    product: await ensurePlanProduct(planId),
  };
}

/**
 * Line item for a plan's Checkout Session.
 *
 * If you created Prices in the Stripe Dashboard, set STRIPE_PRICE_PROFESSIONAL /
 * STRIPE_PRICE_BUSINESS to their price IDs (price_...). Otherwise the price is defined
 * inline from lib/plans.ts — zero Dashboard setup.
 */
export async function planLineItem(
  planId: PaidPlanId,
): Promise<Stripe.Checkout.SessionCreateParams.LineItem> {
  const price = envPriceId(planId);
  if (price) return { price, quantity: 1 };
  return { quantity: 1, price_data: await inlinePriceData(planId) };
}

/** Switch an existing subscription to another paid plan, prorated. */
export async function changeSubscriptionPlan(subscriptionId: string, planId: PaidPlanId) {
  const stripe = getStripe();
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const item = sub.items.data[0];
  const price = envPriceId(planId);
  return stripe.subscriptions.update(subscriptionId, {
    items: [
      price ? { id: item.id, price } : { id: item.id, price_data: await inlinePriceData(planId) },
    ],
    proration_behavior: "create_prorations",
    metadata: { plan: planId },
  });
}

/** Statuses that keep paid features on. past_due gets a grace period while Stripe retries. */
const ACTIVE_STATUSES: Stripe.Subscription.Status[] = ["active", "trialing", "past_due"];

/** Which plan a subscription currently grants, or null if it grants none. */
export function planFromSubscription(sub: Stripe.Subscription): PaidPlanId | null {
  if (!ACTIVE_STATUSES.includes(sub.status)) return null;
  const price = sub.items.data[0]?.price;
  if (price) {
    if (price.id === process.env.STRIPE_PRICE_PROFESSIONAL) return "professional";
    if (price.id === process.env.STRIPE_PRICE_BUSINESS) return "business";
    const productId = typeof price.product === "string" ? price.product : price.product.id;
    const fromProduct = productId.replace(/^pti_/, "");
    if (isPaidPlanId(fromProduct)) return fromProduct;
    // Legacy subscriptions created with throwaway inline products: match by amount.
    const byAmount = PLANS.find((p) => p.amount === price.unit_amount)?.id as PlanId | undefined;
    if (byAmount && isPaidPlanId(byAmount)) return byAmount;
  }
  const meta = sub.metadata?.plan ?? "";
  return isPaidPlanId(meta) ? meta : null;
}
