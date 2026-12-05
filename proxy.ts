import { NextResponse, type NextRequest } from "next/server";

const AUTH_PAGES = ["/login", "/signup"];

/** Only same-site paths are allowed as the post-login destination. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

/**
 * Optimistic routing on the session cookie's presence. The Express backend verifies the
 * session on every API call and clears the cookie when it's no longer valid.
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has("pti_session");
  const { pathname, search, searchParams } = request.nextUrl;

  if (AUTH_PAGES.includes(pathname)) {
    // Already signed in: skip the login/signup form.
    return signedIn
      ? NextResponse.redirect(new URL(safeNext(searchParams.get("next")), request.url))
      : NextResponse.next();
  }

  if (signedIn) return NextResponse.next();
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard/:path*", "/create/:path*", "/account/:path*", "/login", "/signup"],
};
