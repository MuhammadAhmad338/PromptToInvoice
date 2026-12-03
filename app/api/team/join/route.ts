import { ENTITLEMENTS } from "@/lib/plans";
import {
  cleanSeatName,
  forgetSubscription,
  getCurrentAccount,
  getSubscription,
  newSeatId,
  parseSeats,
  readInviteToken,
  serializeSeats,
  setPlanClaim,
} from "@/lib/session";
import { getStripe, planFromSubscription } from "@/lib/stripe";

/** A teammate accepts a Business invite link and takes one of the plan's seats. */
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const form = await request.formData();
  const token = String(form.get("token") ?? "");
  const name = cleanSeatName(String(form.get("name") ?? ""));
  const fail = (reason: string) =>
    Response.redirect(`${origin}/join?token=${encodeURIComponent(token)}&error=${reason}`, 303);

  const invite = readInviteToken(token);
  if (!invite) return fail("invalid");

  try {
    const current = await getCurrentAccount();
    if (current.subscription?.id === invite.sub && current.role !== "none" && current.plan !== "starter") {
      return Response.redirect(`${origin}/account?notice=already_on_team`, 303);
    }

    const sub = await getSubscription(invite.sub, true);
    const plan = sub ? planFromSubscription(sub) : null;
    if (!sub || !plan || ENTITLEMENTS[plan].teamSeats <= 1) return fail("inactive");

    const seats = parseSeats(sub);
    // The owner holds one of the plan's seats.
    if (seats.length >= ENTITLEMENTS[plan].teamSeats - 1) return fail("full");

    const seat = { id: newSeatId(), name };
    await getStripe().subscriptions.update(sub.id, {
      metadata: { seats: serializeSeats([...seats, seat]) },
    });
    forgetSubscription(sub.id);

    const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
    await setPlanClaim({ sub: sub.id, cus: customer, role: "member", seat: seat.id });
    return Response.redirect(`${origin}/account?notice=joined`, 303);
  } catch (error) {
    console.error("Joining team failed:", error);
    return fail("error");
  }
}
