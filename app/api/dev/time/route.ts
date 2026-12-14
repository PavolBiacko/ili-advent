// Time travel for testing on your computer only (npm run dev).
// Disabled completely in production.
import { NextResponse } from "next/server";
import { DEV_TIME_COOKIE } from "@/lib/config";

const disabled = () => process.env.NODE_ENV === "production";

export async function POST(request: Request) {
  if (disabled()) return new Response("Not found", { status: 404 });
  const { at } = await request.json().catch(() => ({}));
  const target = Date.parse(at);
  if (!Number.isFinite(target)) return Response.json({ error: "Bad time" }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(DEV_TIME_COOKIE, String(target - Date.now()), { path: "/", sameSite: "lax" });
  return res;
}

export async function DELETE() {
  if (disabled()) return new Response("Not found", { status: 404 });
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEV_TIME_COOKIE);
  return res;
}
