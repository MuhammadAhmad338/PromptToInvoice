import {
  clearPlanClaim,
  forgetSubscription,
  getCurrentAccount,
  getSubscription,
  parseSeats,
  serializeSeats,
} from "@/lib/session";
import { getStripe } from "@/lib/stripe";

/** The owner removes a teammate's seat, or a teammate leaves the team. */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const form = await request.formData();
  const seatId = String(form.get("seat") ?? "");

  try {
    const account = await getCurrentAccount();
    const isOwner = account.role === "owner";
    const isSelf = account.role === "member" && account.seatId === seatId;
    if (!account.subscription || !(isOwner || isSelf)) {
      return Response.redirect(`${origin}/account?notice=not_allowed`, 303);
    }

    const sub = await getSubscription(account.subscription.id, true);
    if (sub) {
      const seats = parseSeats(sub).filter((s) => s.id !== seatId);
      await getStripe().subscriptions.update(sub.id, { metadata: { seats: serializeSeats(seats) } });
      forgetSubscription(sub.id);
    }

    if (isSelf) {
      await clearPlanClaim();
      return Response.redirect(`${origin}/account?notice=left_team`, 303);
    }
    return Response.redirect(`${origin}/account?notice=seat_removed`, 303);
  } catch (error) {
    console.error("Removing seat failed:", error);
    return Response.redirect(`${origin}/account?notice=error`, 303);
  }
}
