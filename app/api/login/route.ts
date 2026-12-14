import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/config";
import { createSessionToken } from "@/lib/session";
import { checkLogin } from "@/lib/users";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const user = await checkLogin(body.username, body.password);
  if (!user) {
    // Small delay makes password guessing slower.
    await new Promise((r) => setTimeout(r, 600));
    return Response.json({ error: "invalid" }, { status: 401 });
  }
  const res = NextResponse.json({ role: user.role });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(user.username, user.role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return res;
}
