import { getStripe } from "@/lib/stripe";

/**
 * Opens the Stripe Customer Portal (update card, switch plan, cancel).
 * Until accounts exist we identify the customer by their Checkout Session ID.
 */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const form = await request.formData();
  const sessionId = String(form.get("session_id") ?? "");

  try {
    const stripe = getStripe();
    const checkout = await stripe.checkout.sessions.retrieve(sessionId);
    const customer =
      typeof checkout.customer === "string" ? checkout.customer : checkout.customer?.id;
    if (!customer) throw new Error("Checkout Session has no customer");

    const portal = await stripe.billingPortal.sessions.create({
      customer,
      return_url: `${origin}/checkout/success?session_id=${encodeURIComponent(sessionId)}`,
    });
    return Response.redirect(portal.url, 303);
  } catch (error) {
    console.error("Stripe portal failed:", error);
    return Response.redirect(`${origin}/checkout/canceled?error=portal`, 303);
  }
}
