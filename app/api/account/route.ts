import { getAccountInfo } from "@/lib/session";

/** Current plan, entitlements and monthly usage for this browser. */
export async function GET() {
  return Response.json(await getAccountInfo(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
