import Stripe from "stripe";
import { isPaidPlanId } from "@/lib/plans";
import { forgetSubscription, getCurrentAccount } from "@/lib/session";
import {
  changeSubscriptionPlan,
  getStripe,
  planLineItem,
  StripeNotConfiguredError,
} from "@/lib/stripe";

/**
 * Starts a Stripe Checkout subscription for a plan, or switches an existing subscription.
 * Called by a plain <form method="post">, so it works without JS.
 */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const form = await request.formData();
  const plan = String(form.get("plan") ?? "");

  if (!isPaidPlanId(plan)) {
    return Response.redirect(`${origin}/checkout/canceled?error=invalid_plan`, 303);
  }

  try {
    // Already subscribed in this browser: change the plan instead of a second subscription.
    const account = await getCurrentAccount();
    if (account.role === "member") {
      return Response.redirect(`${origin}/account?notice=member_cannot_change`, 303);
    }
    if (account.role === "owner" && account.subscription && account.plan !== "starter") {
      if (account.plan === plan) {
        return Response.redirect(`${origin}/account?notice=already_on_plan`, 303);
      }
      await changeSubscriptionPlan(account.subscription.id, plan);
      forgetSubscription(account.subscription.id);
      return Response.redirect(`${origin}/account?notice=plan_changed`, 303);
    }

    const session = await getStripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [await planLineItem(plan)],
      success_url: `${origin}/api/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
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
