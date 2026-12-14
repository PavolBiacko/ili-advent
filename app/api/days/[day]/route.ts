// Returns one day's gift. Locked days (not yet due, or locked by hand)
// are refused unless you are the admin.
// When Ili opens a gift, it's remembered on the server as opened.
import { getServerNow, getSession, jsonError } from "@/lib/auth";
import { getDay, getLockedDays, setDayOpened } from "@/lib/storage";
import { isUnlocked, isValidDay } from "@/lib/time";

export async function GET(_request: Request, { params }: { params: Promise<{ day: string }> }) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const day = Number((await params).day);
  if (!isValidDay(day)) return jsonError("Unknown day", 404);

  const now = await getServerNow();
  if (session.role !== "admin" && (!isUnlocked(day, now) || (await getLockedDays()).includes(day))) {
    return jsonError("locked", 403);
  }

  // Only Ili's own opening counts; the admin looking at a gift doesn't.
  if (session.role === "viewer") {
    await setDayOpened(day, true).catch((err) => console.error("Could not save opened day", err));
  }

  return Response.json(await getDay(day), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
