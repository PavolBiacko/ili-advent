// First line of defence: anyone not logged in is sent to /login, and only
// the admin can open /admin. Every API route checks the session again.
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "./lib/config";
import { verifySessionToken } from "./lib/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/login") {
    if (session) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return Response.json({ error: "Not logged in" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if ((pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) && session.role !== "admin") {
    if (pathname.startsWith("/api/")) {
      return Response.json({ error: "Admins only" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Everything except Next's own files, static assets, and the login API.
  matcher: ["/((?!_next/|favicon.ico|icon.svg|apple-icon.png|api/login|api/logout).*)"],
};
