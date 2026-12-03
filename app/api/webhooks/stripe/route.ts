import type Stripe from "stripe";
import { forgetSubscription } from "@/lib/session";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe webhook: the source of truth for who is subscribed to what.
 *
 * Local testing:  stripe listen --forward-to localhost:3000/api/webhooks/stripe
 * then put the printed whsec_... secret in STRIPE_WEBHOOK_SECRET.
 *
 * Plan access is checked against Stripe on demand (see lib/session.ts); here we just drop
 * cached subscriptions so changes apply right away.
 *
 * TODO(auth + database): persist subscription state per user in the handlers below.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return new Response("Webhook not configured", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  // Signature verification needs the raw, unparsed body.
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = await getStripe().webhooks.constructEventAsync(payload, signature, secret);
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      console.log(
        `[stripe] New subscription: plan=${session.metadata?.plan} customer=${session.customer} email=${session.customer_details?.email}`,
      );
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      forgetSubscription(sub.id);
      console.log(
        `[stripe] Subscription ${sub.id} ${event.type.split(".").pop()}: status=${sub.status} plan=${sub.metadata?.plan}`,
      );
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      console.log(`[stripe] Payment failed for customer ${invoice.customer}`);
      break;
    }
    default:
      break;
  }

  return Response.json({ received: true });
}
