import { getCurrentAccount } from "@/lib/session";
import { getStripe } from "@/lib/stripe";

/** Opens the Stripe Customer Portal (update card, invoices, cancel) for the plan owner. */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;

  try {
    const account = await getCurrentAccount();
    if (account.role !== "owner" || !account.customerId) {
      return Response.redirect(`${origin}/account?notice=no_billing`, 303);
    }
    const portal = await getStripe().billingPortal.sessions.create({
      customer: account.customerId,
      return_url: `${origin}/account`,
    });
    return Response.redirect(portal.url, 303);
  } catch (error) {
    console.error("Stripe portal failed:", error);
    return Response.redirect(`${origin}/checkout/canceled?error=portal`, 303);
  }
}
