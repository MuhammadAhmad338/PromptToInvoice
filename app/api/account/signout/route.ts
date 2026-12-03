import { clearPlanClaim } from "@/lib/session";

/** Removes the plan from this browser. The subscription itself is untouched. */
export async function POST(request: Request) {
  await clearPlanClaim();
  return Response.redirect(new URL("/account?notice=signed_out", request.url), 303);
}
