import Stripe from "stripe";
import { PAID_PLAN_IDS, type PaidPlanId } from "@/lib/plans";
import { getStripe, planLineItem, StripeNotConfiguredError } from "@/lib/stripe";

/**
 * Starts a Stripe Checkout subscription for a plan.
 * Called by a plain <form method="post"> on the pricing section, so it works without JS.
 */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const form = await request.formData();
  const plan = String(form.get("plan") ?? "");

  if (!PAID_PLAN_IDS.includes(plan as PaidPlanId)) {
    return Response.redirect(`${origin}/checkout/canceled?error=invalid_plan`, 303);
  }

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [planLineItem(plan as PaidPlanId)],
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/canceled`,
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      metadata: { plan },
      subscription_data: { metadata: { plan } },
    });

    if (!session.url) throw new Error("Checkout Session has no URL");
    return Response.redirect(session.url, 303);
  } catch (error) {
    let reason = "stripe_error";
    if (error instanceof StripeNotConfiguredError) {
      reason = "not_configured";
    } else if (error instanceof Stripe.errors.StripeAuthenticationError) {
      reason = "bad_key";
    }
    console.error("Stripe checkout failed:", error);
    return Response.redirect(`${origin}/checkout/canceled?error=${reason}`, 303);
  }
}
