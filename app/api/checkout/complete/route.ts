import { setPlanClaim } from "@/lib/session";
import { getStripe } from "@/lib/stripe";

/** Checkout claims older than this are refused, so an old leaked link can't grant access. */
const CLAIM_WINDOW_SECONDS = 24 * 60 * 60;

/**
 * Stripe redirects here after a successful Checkout. We verify the session with Stripe,
 * remember the subscription in a signed cookie, then show the success page.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id") ?? "";
  const success = new URL("/checkout/success", url.origin);
  success.searchParams.set("session_id", sessionId);

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    const subscription =
      typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
    const customer = typeof session.customer === "string" ? session.customer : session.customer?.id;
    const fresh = Date.now() / 1000 - session.created < CLAIM_WINDOW_SECONDS;

    if (session.status === "complete" && subscription && customer && fresh) {
      await setPlanClaim({ sub: subscription, cus: customer, role: "owner" });
    }
  } catch (error) {
    console.error("Could not complete checkout:", error);
  }
  return Response.redirect(success, 303);
}
