import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic check only: send visitors without a session cookie to the login page.
 * The Express backend verifies the session on every API call.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has("pti_session")) return NextResponse.next();
  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard/:path*", "/create/:path*", "/account/:path*"],
};
