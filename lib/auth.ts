// Server-only helpers for reading the session and the current time.
import "server-only";
import { cookies } from "next/headers";
import { DEV_TIME_COOKIE, SESSION_COOKIE } from "./config";
import { verifySessionToken } from "./session";

export async function getSession() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/**
 * "Now" as the server sees it. On your computer (npm run dev) the dev
 * time-travel panel can shift it, so you can test unlocking without
 * waiting for midnight. In production the shift is always ignored.
 */
export async function getServerNow() {
  const now = Date.now();
  if (process.env.NODE_ENV === "production") return now;
  const store = await cookies();
  const offset = Number(store.get(DEV_TIME_COOKIE)?.value);
  return Number.isFinite(offset) ? now + offset : now;
}

export function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}
