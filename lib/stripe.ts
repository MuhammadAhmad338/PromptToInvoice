import "server-only";
import Stripe from "stripe";
import { getPlan, type PaidPlanId } from "@/lib/plans";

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

/**
 * Line item for a plan's Checkout Session.
 *
 * If you created Products/Prices in the Stripe Dashboard, set
 * STRIPE_PRICE_PROFESSIONAL / STRIPE_PRICE_BUSINESS to their price IDs (price_...).
 * Otherwise the price is defined inline from lib/plans.ts — zero Dashboard setup.
 */
export function planLineItem(planId: PaidPlanId): Stripe.Checkout.SessionCreateParams.LineItem {
  const envPrice =
    planId === "professional"
      ? process.env.STRIPE_PRICE_PROFESSIONAL
      : process.env.STRIPE_PRICE_BUSINESS;
  if (envPrice) return { price: envPrice, quantity: 1 };

  const plan = getPlan(planId)!;
  return {
    quantity: 1,
    price_data: {
      currency: "usd",
      unit_amount: plan.amount!,
      recurring: { interval: "month" },
      product_data: { name: `PromptToInvoice ${plan.name}` },
    },
  };
}
