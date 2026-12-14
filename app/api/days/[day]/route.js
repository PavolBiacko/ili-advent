// Returns one day's gift. Locked days are refused unless you are the admin.
import { getServerNow, getSession, jsonError } from "@/lib/auth.js";
import { getDay } from "@/lib/storage.js";
import { isUnlocked, isValidDay } from "@/lib/time.js";

export async function GET(_request, { params }) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const day = Number((await params).day);
  if (!isValidDay(day)) return jsonError("Unknown day", 404);

  const now = await getServerNow();
  if (session.role !== "admin" && !isUnlocked(day, now)) {
    return jsonError("locked", 403);
  }

  return Response.json(await getDay(day), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
